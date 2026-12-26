export type TaskBrief = { goal: string; boundaries: string; checks: string };
export const BRIEF_LIMIT = 700;
export const emptyBrief: TaskBrief = { goal: '', boundaries: '', checks: '' };

export function normalizeBrief(value: unknown): TaskBrief {
  const raw = value && typeof value === 'object' ? value as Partial<TaskBrief> : {};
  const field = (key: keyof TaskBrief) => typeof raw[key] === 'string' ? raw[key].slice(0, BRIEF_LIMIT) : '';
  return { goal: field('goal'), boundaries: field('boundaries'), checks: field('checks') };
}

export function withTaskBrief(prompt: string, value: unknown): string {
  const brief = normalizeBrief(value);
  const lines = [
    ['Goal', brief.goal], ['Boundaries (do not change)', brief.boundaries],
    ['Acceptance checks (report actual results)', brief.checks]
  ].filter(([, value]) => value.trim()).map(([label, value]) => label + ': ' + value.trim());
  if (!lines.length) return prompt;
  return 'Task brief for this chat (user-provided; obey workspace permissions):\n' +
    lines.join('\n') + '\n\nCurrent request:\n' + prompt;
}
