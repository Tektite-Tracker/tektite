import { describe, expect, it } from 'vitest';
import { parsePolicySearch } from './parsers';
import { toGateRows } from './transforms';

const gate = (name: string, rule: string, kinds: string[] | null = null) => ({
  name,
  rule,
  kinds,
  labels: null,
  blocks: 'done',
});

describe('policy gates', () => {
  it('A gate', () => {
    const [row] = toGateRows([gate('evidence first', 'passing-evidence', ['ticket'])], null);
    expect(row).toMatchObject({ kinds: ['ticket'], labels: [], outcome: null });
    expect(row?.gate.blocks).toBe('done');
  });

  it('Gates met or not for a node', () => {
    const rows = toGateRows(
      [gate('a', 'plan-approval'), gate('b', 'passing-evidence')],
      [{ name: 'b', rule: 'passing-evidence', blocks: 'done', met: false, reason: 'no evidence', items: ['x'] }],
    );
    expect(rows[0]?.outcome).toBeNull();
    expect(rows[1]?.outcome).toEqual({ met: false, reason: 'no evidence', items: ['x'] });
  });

  it('No policy file', () => {
    expect(toGateRows(null, null)).toEqual([]);
    expect(toGateRows([], [])).toEqual([]);
  });

  it('Picking a node', () => {
    expect(parsePolicySearch({ node: ' t1 ' })).toEqual({ node: 't1' });
    expect(parsePolicySearch({ node: '' })).toEqual({ node: undefined });
  });
});
