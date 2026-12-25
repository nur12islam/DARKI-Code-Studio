import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import { applyReviewedChange, literalEdit, readEditableSnapshot } from './reviewedEdits';

async function inProject(fn: (root:string) => Promise<void>) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'darki-edits-'));
  try { await fn(root); } finally { await fs.rm(root, {recursive:true, force:true}); }
}

test('exact edits preserve literal dollar syntax and reject ambiguous replacements', () => {
  assert.deepEqual(literalEdit('before TARGET after', 'TARGET', '$& and $1', false), {after:'before $& and $1 after',count:1});
  assert.throws(() => literalEdit('x x', 'x', 'y', false), /ambiguous/i);
  assert.deepEqual(literalEdit('x x', 'x', '$$', true), {after:'$$ $$',count:2});
  assert.throws(() => literalEdit('a', 'missing', 'b', false), /not found/);
});

test('reviewed edits and undo refuse to discard an intervening user change', async () => {
  await inProject(async root => {
    const file = path.join(root,'note.txt');
    await fs.writeFile(file,'before');
    const snapshot = await readEditableSnapshot(root,'note.txt');
    await fs.writeFile(file,'user change');
    await assert.rejects(() => applyReviewedChange(root,'note.txt',snapshot,'AI change'), /changed since/);
    assert.equal(await fs.readFile(file,'utf8'),'user change');
    await applyReviewedChange(root,'note.txt','user change','AI change');
    await fs.writeFile(file,'later user edit');
    await assert.rejects(() => applyReviewedChange(root,'note.txt','AI change','user change'), /changed since/);
    assert.equal(await fs.readFile(file,'utf8'),'later user edit');
  });
});

test('new-file and deletion snapshots never treat existing directories or files as missing', async () => {
  await inProject(async root => {
    await fs.mkdir(path.join(root,'directory'));
    await assert.rejects(() => readEditableSnapshot(root,'directory'), /regular files/);
    assert.equal(await readEditableSnapshot(root,'new.txt'),null);
    await fs.writeFile(path.join(root,'new.txt'),'existing');
    await assert.rejects(() => applyReviewedChange(root,'new.txt',null,'replacement'), /changed since/);
    await applyReviewedChange(root,'new.txt','existing',null);
    await fs.writeFile(path.join(root,'new.txt'),'restored by user');
    await assert.rejects(() => applyReviewedChange(root,'new.txt',null,'existing'), /changed since/);
    assert.equal(await fs.readFile(path.join(root,'new.txt'),'utf8'),'restored by user');
  });
});

test('undo of a created file removes only that file, preserving an existing folder', async () => {
  await inProject(async root => {
    await fs.mkdir(path.join(root,'empty'));
    await applyReviewedChange(root,'empty/new.txt',null,'generated');
    await applyReviewedChange(root,'empty/new.txt','generated',null);
    assert.ok((await fs.stat(path.join(root,'empty'))).isDirectory());
  });
});

test('non-UTF-8 data is rejected and a UTF-8 BOM is retained', async () => {
  await inProject(async root => {
    await fs.writeFile(path.join(root,'binary.bin'),Buffer.from([0xff,0x00,0xff]));
    await assert.rejects(() => readEditableSnapshot(root,'binary.bin'), /UTF-8/);
    await fs.writeFile(path.join(root,'bom.txt'),'\uFEFFtext');
    assert.equal(await readEditableSnapshot(root,'bom.txt'),'\uFEFFtext');
  });
});
