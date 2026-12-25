import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIEF_LIMIT, emptyBrief, normalizeBrief, withTaskBrief } from '../src/lib/taskBrief';

test('empty or old task brief does not modify the prompt', () => {
  assert.equal(withTaskBrief('Fix a bug', undefined), 'Fix a bug');
  assert.deepEqual(normalizeBrief(null), emptyBrief);
});
test('task brief carries goal, boundaries, and verification into the next user request', () => {
  const value = { goal: 'Fix the reader', boundaries: 'Do not change Firebase', checks: 'Run the PDF tests' };
  const result = withTaskBrief('Continue', value);
  assert.match(result, /Goal: Fix the reader/);
  assert.match(result, /Boundaries.*Do not change Firebase/);
  assert.match(result, /Acceptance checks.*Run the PDF tests/);
  assert.ok(result.endsWith('Current request:\nContinue'));
});
test('stored fields are bounded and malformed fields ignored', () => {
  assert.deepEqual(normalizeBrief({ goal: 'x'.repeat(BRIEF_LIMIT + 1), checks: 42 }), { goal: 'x'.repeat(BRIEF_LIMIT), boundaries: '', checks: '' });
});
