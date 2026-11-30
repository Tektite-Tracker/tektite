import { describe, expect, it } from 'vitest';
import { toStatusGroups } from './transforms';

const item = (ref: string, status: string, priority: unknown = null, title = ref) => ({ ref, status, priority, title });

describe('toStatusGroups', () => {
  it('Group order', () => {
    const groups = toStatusGroups([
      item('a', 'done'),
      item('b', 'open'),
      item('c', 'active'),
      item('d', 'dropped'),
      item('e', 'blocked'),
      item('f', 'review'),
    ]);
    expect(groups.map((group) => group.id)).toEqual(['active', 'review', 'blocked', 'open', 'done', 'dropped']);
  });

  it('A status outside the six', () => {
    const groups = toStatusGroups([item('a', 'dropped'), item('b', 'parked')]);
    expect(groups.map((group) => group.id)).toEqual(['dropped', 'other']);
    expect(groups[1]?.items[0]?.status).toBe('parked');
  });

  it('Rows within a group are ordered by priority', () => {
    const groups = toStatusGroups([
      item('none', 'open'),
      item('low', 'open', 'low'),
      item('crit', 'open', 'Critical'),
      item('high', 'open', 'high'),
      item('med', 'open', 'medium'),
    ]);
    expect(groups[0]?.items.map((row) => row.ref)).toEqual(['crit', 'high', 'med', 'low', 'none']);
  });
});
