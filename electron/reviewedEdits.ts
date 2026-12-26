import fs from 'node:fs/promises';
import { assertSafePath, createProjectItem, deleteProjectItem, isProtectedRepoPath, isSensitiveFile, writeProjectFile } from './security';

function assertEditable(relative: string) {
  if (!relative.trim() || isProtectedRepoPath(relative) || isSensitiveFile(relative)) {
    throw new Error('This path cannot be modified by an AI edit.');
  }
}

/** Only ENOENT means a missing file; directories, oversized files and blocked
 * paths must not be mistaken for a new file. */
export async function readEditableSnapshot(root: string, relative: string): Promise<string | null> {
  assertEditable(relative);
  const target = await assertSafePath(root, relative);
  try {
    const stat = await fs.lstat(target);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Only regular files may be edited.');
    if (stat.size > 2_500_000) throw new Error('File exceeds the 2.5 MB editor limit.');
    const bytes = await fs.readFile(target);
    if (bytes.includes(0)) throw new Error('The agent can only edit UTF-8 text files.');
    try {
      return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch {
      throw new Error('The agent can only edit UTF-8 text files.');
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export function literalEdit(before: string, find: string, replacement: string, replaceAll: boolean) {
  if (!find) throw new Error('The find text is required.');
  const pieces = before.split(find);
  const count = pieces.length - 1;
  if (!count) throw new Error('The find text was not found. Re-read the file and use its current content.');
  if (count > 1 && !replaceAll) throw new Error('The find text is ambiguous. Include more surrounding context or explicitly replace all occurrences.');
  const after = pieces.join(replacement);
  if (Buffer.byteLength(after, 'utf8') > 2_000_000) throw new Error('File content exceeds the 2 MB limit.');
  return { after, count };
}

/** Re-check the snapshot after asynchronous approval (or before undo).
 * A changed file requires a fresh review instead of silently overwriting it. */
export async function applyReviewedChange(root: string, relative: string, before: string | null, after: string | null) {
  const current = await readEditableSnapshot(root, relative);
  if (current !== before) throw new Error('The file changed since this edit was reviewed. Re-read it and review a fresh change.');
  if (after === null) {
    if (before !== null) await deleteProjectItem(root, relative);
  } else if (before === null) {
    // Exclusive creation avoids overwriting a file that appeared during review.
    await createProjectItem(root, relative, 'file', after, false);
  } else {
    await writeProjectFile(root, relative, after);
  }
}
