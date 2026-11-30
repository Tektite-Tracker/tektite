import { describe, expect, it } from 'vitest';
import { parseApiError, parseRequiredText, parseUnifiedDiff } from './parsers';

describe('parseApiError', () => {
  it('A request fails', () => {
    expect(parseApiError({ kind: 'not_found', message: 'no such node', hint: 'check the ref' })).toEqual({ kind: 'not_found', message: 'no such node', hint: 'check the ref', gates: [] });
    expect(parseApiError('boom').message).toBe('boom');
    expect(parseApiError(null)).toEqual({ kind: '', message: '', hint: '', gates: [] });
  });

  it('A policy gate refuses an action', () => {
    const parsed = parseApiError({
      kind: 'policy',
      message: 'completion gate failed',
      gates: [{ name: 'evidence', rule: 'done-needs-evidence', reason: 'no evidence attached', blocks: 'done', items: ['ticket-a-3f1'], met: false }, { name: 'claim', rule: 'claimed', reason: '', blocks: 'done', met: true }],
    });
    expect(parsed.gates).toHaveLength(2);
  });
});

describe('parseUnifiedDiff', () => {
  const line = (text: string, mark: string, flags = {}) => ({ text, mark, added: false, removed: false, header: false, ...flags });

  it('Comparing two revisions', () => {
    const diff = '--- revision 1\n+++ revision 2\n@@ -1,2 +1,2 @@\n keep\n-old\n+new\n';
    expect(parseUnifiedDiff(diff)).toEqual([
      line('--- revision 1', '', { header: true }),
      line('+++ revision 2', '', { header: true }),
      line('@@ -1,2 +1,2 @@', '', { header: true }),
      line('keep', ' '),
      line('old', '-', { removed: true }),
      line('new', '+', { added: true }),
    ]);
    expect(parseUnifiedDiff('@@ -1 +1 @@\n----\n++++')).toEqual([line('@@ -1 +1 @@', '', { header: true }), line('---', '-', { removed: true }), line('+++', '+', { added: true })]);
    expect(parseUnifiedDiff('')).toEqual([]);
  });
});

describe('parseRequiredText', () => {
  it('A reason is required', () => {
    expect(parseRequiredText('  because  ')).toBe('because');
    expect(parseRequiredText('   ')).toBeNull();
    expect(parseRequiredText('')).toBeNull();
  });
});
