import { describe, expect, it } from 'vitest';
import { selectGroupId, selectPriorityIcon, selectPriorityRank } from './selectors';

describe('work selectors', () => {
  it('Rows within a group are ordered by priority', () => {
    expect(selectPriorityRank('critical')).toBeLessThan(selectPriorityRank('high'));
    expect(selectPriorityRank('LOW')).toBeLessThan(selectPriorityRank(null));
    expect(selectPriorityRank(2)).toBe(selectPriorityRank(undefined));
  });

  it('A status outside the six', () => {
    expect(selectGroupId('review')).toBe('review');
    expect(selectGroupId('parked')).toBe('other');
  });
});

describe('selectPriorityIcon', () => {
  it('picks an icon for every priority and falls back for new ones', () => {
    expect(selectPriorityIcon('critical')).toBe('priority-critical');
    expect(selectPriorityIcon('urgent')).toBe('priority-medium');
  });
});
