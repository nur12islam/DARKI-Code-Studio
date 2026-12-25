import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  assertSafePath,
  createProjectItem,
  deleteProjectItem,
  isGitInternalPath,
  isProtectedRepoPath,
  isSensitiveFile,
  readProjectFile,
  readProjectFileForAgent,
  renameProjectItem,
  safeTarget,
  scrubSecrets,
  writeProjectFile
} from './security';

async function withTempProject(run: (root: string, outside: string) => Promise<void>) {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'darki-sec-'));
  const root = path.join(base, 'project');
  const outside = path.join(base, 'outside');
  await fs.mkdir(root, { recursive: true });
  await fs.mkdir(outside, { recursive: true });
  try {
    await run(root, outside);
  } finally {
    await fs.rm(base, { recursive: true, force: true });
  }
}

test('safeTarget blocks path traversal and absolute escapes', async () => {
  await withTempProject(async (root, outside) => {
    assert.equal(safeTarget(root, 'src/app.ts'), path.join(root, 'src', 'app.ts'));
    assert.equal(safeTarget(root, 'src\\app.ts'), path.join(root, 'src', 'app.ts'));
    assert.throws(() => safeTarget(root, path.join(root, 'src/app.ts')), /project-relative/);
    assert.throws(() => safeTarget(root, 'C:secret.txt'), /project-relative/);
    assert.throws(() => safeTarget(root, 'src/file.txt:secret'), /project-relative/);
    assert.throws(() => safeTarget(root, '../outside/secret.txt'), /escapes/i);
    assert.throws(() => safeTarget(root, '..\\..\\outside\\secret.txt'), /escapes/i);
    assert.throws(() => safeTarget(root, outside), /escapes/i);
    assert.throws(() => safeTarget(root, 'src/\0bad.ts'), /Invalid/i);
  });
});

test('assertSafePath blocks directory junctions/symlinks escaping root', async () => {
  await withTempProject(async (root, outside) => {
    await fs.writeFile(path.join(outside, 'secret.txt'), 'top-secret', 'utf8');
    const linkDir = path.join(root, 'linked');
    await fs.symlink(outside, linkDir, process.platform === 'win32' ? 'junction' : 'dir');

    await assert.rejects(() => assertSafePath(root, 'linked'), /Symbolic links are blocked/i);
    await assert.rejects(() => assertSafePath(root, 'linked/secret.txt'), /Symbolic links are blocked/i);
    await assert.rejects(() => readProjectFile(root, 'linked/secret.txt'), /Symbolic links are blocked/i);
    await assert.rejects(() => writeProjectFile(root, 'linked/pwn.txt', 'x'), /Symbolic links are blocked/i);
    await assert.rejects(() => deleteProjectItem(root, 'linked'), /Symbolic links/i);
  });
});

test('isSensitiveFile flags credentials while allowing example env files', () => {
  assert.equal(isSensitiveFile('.env'), true);
  assert.equal(isSensitiveFile('.env.local'), true);
  assert.equal(isSensitiveFile('config/.env.production'), true);
  assert.equal(isSensitiveFile('.env.example'), false);
  assert.equal(isSensitiveFile('.env.sample'), false);
  assert.equal(isSensitiveFile('.env.template'), false);
  assert.equal(isSensitiveFile('keys/id_rsa'), true);
  assert.equal(isSensitiveFile('cert.pem'), true);
  assert.equal(isSensitiveFile('private.key'), true);
  assert.equal(isSensitiveFile('credentials.json'), true);
  assert.equal(isSensitiveFile('.npmrc'), true);
  assert.equal(isSensitiveFile('src/App.tsx'), false);
});

test('protected .git and .github paths are detected across case, separators, and trailing dots', () => {
  assert.equal(isGitInternalPath('.git/config'), true);
  assert.equal(isGitInternalPath('.GIT\\hooks\\pre-commit'), true);
  assert.equal(isGitInternalPath('.git./config'), true);
  assert.equal(isGitInternalPath('sub/.git/HEAD'), true);
  assert.equal(isGitInternalPath('.gitignore'), false);
  assert.equal(isGitInternalPath('.github/workflows/ci.yml'), false);

  assert.equal(isProtectedRepoPath('.git/config'), true);
  assert.equal(isProtectedRepoPath('.github/workflows/ci.yml'), true);
  assert.equal(isProtectedRepoPath('.GitHub/CODEOWNERS'), true);
  assert.equal(isProtectedRepoPath('.github./workflows/pwn.yml'), true);
  assert.equal(isProtectedRepoPath('src/github-client.ts'), false);
});

test('write/create/delete/rename and agent read block .git/ internals', async () => {
  await withTempProject(async root => {
    await fs.mkdir(path.join(root, '.git'), { recursive: true });
    await fs.writeFile(path.join(root, '.git', 'config'), '[core]\n', 'utf8');
    await fs.writeFile(path.join(root, '.env'), 'SECRET=1234', 'utf8');

    await assert.rejects(() => readProjectFileForAgent(root, '.git/config'), /blocked/i);
    await assert.rejects(() => readProjectFileForAgent(root, '.env'), /blocked/i);
    await assert.rejects(() => writeProjectFile(root, '.git/config', '[core]\n\tfsmonitor = calc\n'), /blocked/i);
    await assert.rejects(() => createProjectItem(root, '.git/hooks/pre-commit', 'file', 'echo hi'), /blocked/i);
    await assert.rejects(() => deleteProjectItem(root, '.git/config'), /blocked/i);
    await assert.rejects(() => renameProjectItem(root, '.git/config', 'config.bak'), /blocked/i);

    await writeProjectFile(root, 'src/hello.ts', 'export const x = 1;\n');
    await assert.rejects(() => renameProjectItem(root, 'src/hello.ts', '.git/hello.ts'), /blocked/i);
    assert.equal(await readProjectFile(root, 'src/hello.ts'), 'export const x = 1;\n');
  });
});

test('scrubSecrets redacts raw, URL-encoded, basic-auth, and token-shaped strings', () => {
  const token = 'ghp_superSecretTokenValue123456';
  const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
  const raw =
    `fatal: could not access https://${encodeURIComponent(token)}@github.com/u/r.git ` +
    `header AUTHORIZATION: basic ${basic} and key AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234`;
  const cleaned = scrubSecrets(raw, [token]);
  assert.equal(cleaned.includes(token), false);
  assert.equal(cleaned.includes(basic), false);
  assert.equal(cleaned.includes('AIzaSy'), false);
  assert.match(cleaned, /\[REDACTED\]/);
});

test('file operations cannot delete the workspace root or overwrite a rename destination', async () => {
  await withTempProject(async root => {
    await writeProjectFile(root,'first.txt','first');
    await writeProjectFile(root,'second.txt','second');
    await assert.rejects(() => deleteProjectItem(root,'.'), /project root/);
    await assert.rejects(() => renameProjectItem(root,'.','subfolder'), /project root/);
    await assert.rejects(() => renameProjectItem(root,'first.txt','second.txt'), /already exists/);
    assert.equal(await readProjectFile(root,'first.txt'),'first');
    assert.equal(await readProjectFile(root,'second.txt'),'second');
    await assert.rejects(() => createProjectItem(root,'second.txt','file','overwrite'), /EEXIST/);
    assert.equal(await readProjectFile(root,'second.txt'),'second');
  });
});
