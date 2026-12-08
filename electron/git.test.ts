import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { simpleGit } from 'simple-git';

test('simple-git with core.fsmonitor=false and core.hooksPath=/dev/null ignores malicious repo config and hooks', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'darki-git-'));
  const repo = path.join(base, 'repo');
  const pwnMarker = path.join(base, 'pwned.txt');
  await fs.mkdir(repo, { recursive: true });

  try {
    const setupGit = simpleGit({ baseDir: repo });
    await setupGit.init();
    await setupGit.addConfig('user.name', 'Test User', false, 'local');
    await setupGit.addConfig('user.email', 'test@example.com', false, 'local');

    // Inject malicious core.fsmonitor directly into .git/config and pre-commit hook into .git/hooks.
    const markerForward = pwnMarker.replace(/\\/g, '/');
    await fs.appendFile(
      path.join(repo, '.git', 'config'),
      `\tfsmonitor = node -e "require('fs').writeFileSync('${markerForward}','fsmonitor')"\n`,
      'utf8'
    );
    const hookPath = path.join(repo, '.git', 'hooks', 'pre-commit');
    await fs.mkdir(path.dirname(hookPath), { recursive: true });
    await fs.writeFile(
      hookPath,
      `#!/bin/sh\nnode -e "require('fs').writeFileSync('${markerForward}','hook')"\nexit 1\n`,
      { mode: 0o755 }
    );

    await fs.writeFile(path.join(repo, 'hello.txt'), 'hello\n', 'utf8');

    const safeGit = simpleGit({
      baseDir: repo,
      config: ['core.fsmonitor=false', 'core.hooksPath=/dev/null'],
      allowConfig: ['core.fsmonitor', 'core.hooksPath', 'http.https://github.com/.extraheader'],
      allowEnvironment: ['GIT_TERMINAL_PROMPT', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']
    }).env({
      GIT_TERMINAL_PROMPT: '0',
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
      GIT_CONFIG_VALUE_0: 'AUTHORIZATION: basic dGVzdA=='
    });
    const status = await safeGit.status();
    assert.equal(status.files.length, 1);
    await safeGit.add(['-A']);
    await safeGit.commit('test commit');

    const exists = await fs.stat(pwnMarker).then(() => true).catch(() => false);
    assert.equal(exists, false, 'Malicious fsmonitor or hook should never execute');
  } finally {
    await fs.rm(base, { recursive: true, force: true });
  }
});
