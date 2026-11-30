import { describe, expect, it } from 'vitest';
import { parseUnifiedDiff } from './diff';

describe('parseUnifiedDiff', () => {
  const line = (text: string, mark: string, flags = {}) => ({
    text,
    mark,
    added: false,
    removed: false,
    header: false,
    ...flags,
  });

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
    expect(parseUnifiedDiff('@@ -1 +1 @@\n----\n++++')).toEqual([
      line('@@ -1 +1 @@', '', { header: true }),
      line('---', '-', { removed: true }),
      line('+++', '+', { added: true }),
    ]);
    expect(parseUnifiedDiff('')).toEqual([]);
  });
});
