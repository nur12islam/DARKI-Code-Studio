import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { startStaticServer, stopStaticServer } from './preview';

function rawRequest(port: number, reqPath: string, hostHeader: string): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        path: reqPath,
        method: 'GET',
        headers: { Host: hostHeader }
      },
      res => {
        let body = '';
        res.on('data', chunk => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode || 0, headers: res.headers, body });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('static preview server checks Host header, omits wildcard CORS, and blocks symlink escapes', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'darki-preview-'));
  const root = path.join(base, 'site');
  const outside = path.join(base, 'outside');
  await fs.mkdir(root, { recursive: true });
  await fs.mkdir(outside, { recursive: true });
  await fs.writeFile(path.join(root, 'index.html'), '<h1>Hello</h1>', 'utf8');
  await fs.writeFile(path.join(outside, 'leak.txt'), 'secret-outside', 'utf8');
  await fs.symlink(outside, path.join(root, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');

  try {
    const url = await startStaticServer(root);
    const parsed = new URL(url);
    const port = Number(parsed.port);

    const okRes = await rawRequest(port, '/index.html', `127.0.0.1:${port}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body, '<h1>Hello</h1>');
    assert.equal(okRes.headers['access-control-allow-origin'], undefined);

    const badHost = await rawRequest(port, '/index.html', 'evil.example:80');
    assert.equal(badHost.status, 403);

    const symlinkEscape = await rawRequest(port, '/linked/leak.txt', `127.0.0.1:${port}`);
    assert.equal(symlinkEscape.status, 403);
    assert.equal(symlinkEscape.body.includes('secret-outside'), false);
  } finally {
    stopStaticServer();
    await fs.rm(base, { recursive: true, force: true });
  }
});
