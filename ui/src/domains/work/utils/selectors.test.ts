import { describe, expect, it } from 'vitest';
import { selectGroupId, selectPriorityRank } from './selectors';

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
