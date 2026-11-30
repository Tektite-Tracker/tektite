import { describe, expect, it } from 'vitest';
import { selectProgress, selectStatusCounts } from './selectors';
import { toBlockedBy, toSpecRollups, toTree } from './transforms';

const node = (ref: string, kind: string, status: string, parent = '') => ({ ref, kind, status, parent, title: ref });

describe('specs rollups', () => {
  it('Progress counts finished tickets', () => {
    const statuses = [...Array(4).fill('done'), ...Array(2).fill('dropped'), ...Array(4).fill('open')];
    expect(selectProgress(statuses)).toEqual({ done: 4, total: 8, none: false });
  });

  it('Specs with no tickets', () => {
    expect(selectProgress([]).none).toBe(true);
  });

  it('Listing specs', () => {
    const nodes = [
      node('s', 'spec', 'open'),
      node('p', 'plan', 'open', 's'),
      node('t1', 'ticket', 'done', 'p'),
      node('t2', 'ticket', 'open', 'p'),
      node('g1', 'gap', 'open', 's'),
      node('g2', 'gap', 'done', 's'),
    ];
    const [rollup] = toSpecRollups(nodes, new Set(['p']));
    expect(rollup).toMatchObject({ progress: { done: 1, total: 2 }, openGaps: 1, awaiting: 1 });
  });

  it('Contents', () => {
    const nodes = [node('s', 'spec', 'open'), node('p', 'plan', 'open', 's'), node('t', 'ticket', 'open', 'p')];
    const tree = toTree('s', nodes);
    expect(tree[0]?.node.ref).toBe('p');
    expect(tree[0]?.children[0]?.node.ref).toBe('t');
  });

  it('Progress by status', () => {
    expect(selectStatusCounts(['done', 'open', 'open'])).toEqual([
      { status: 'open', count: 2 },
      { status: 'done', count: 1 },
    ]);
  });

  it('Open gaps', () => {
    const nodes = [
      { ref: 't', title: 't', blocked_by: ['g'] },
      { ref: 'u', title: 'u', blocked_by: null },
    ];
    expect(toBlockedBy('g', nodes).map((item) => item.ref)).toEqual(['t']);
  });
});
