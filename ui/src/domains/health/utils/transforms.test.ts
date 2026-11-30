import { describe, expect, it } from 'vitest';
import { selectTarget } from './selectors';
import { mergeStale, toCounts, toPolicyViolations, toSeverityGroups } from './transforms';

const problem = (code: string, severity: string, ref = '') => ({
  code,
  severity,
  ref,
  path: 'p.md',
  line: 0,
  message: code,
});

describe('health findings', () => {
  it('Counts', () => {
    const problems = [problem('A', 'error'), problem('B', 'warning'), problem('C', 'warning'), problem('D', 'note')];
    expect(toCounts(problems)).toEqual({ error: 1, warning: 2, note: 1 });
    expect(toSeverityGroups(problems).map((group) => group.id)).toEqual(['error', 'warning', 'note']);
  });

  it('Data that skips the rules', () => {
    const problems = [problem('TKT-E105', 'error', 't1'), problem('B', 'warning')];
    expect(toPolicyViolations(problems)).toHaveLength(1);
    expect(toSeverityGroups(problems).map((group) => group.id)).toEqual(['warning']);
  });

  it('Including the stale check', () => {
    const merged = mergeStale([problem('A', 'error')], [problem('TKT-W115', 'warning'), problem('A', 'error')]);
    expect(merged.map((item) => item.code)).toEqual(['A', 'TKT-W115']);
    expect(mergeStale(null, null)).toEqual([]);
  });

  it('Opening the node', () => {
    expect(selectTarget({ ref: 't1' })).toBe('t1');
    expect(selectTarget({ evidence: 'e1' })).toBe('e1');
    expect(selectTarget({})).toBe('');
  });
});
