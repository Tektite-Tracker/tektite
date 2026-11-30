import { describe, expect, it } from 'vitest';
import { refOfKey, toInboxGroups } from './transforms';

describe('toInboxGroups', () => {
  it('A ticket can appear in two groups', () => {
    const groups = toInboxGroups({
      approval: [],
      override: [{ ref: 't-1' }],
      review: [{ ref: 't-1' }, { ref: 't-2' }],
    });
    expect(groups.map((group) => group.id)).toEqual(['override', 'review']);
    expect(groups.flatMap((group) => group.items.map((row) => row.key))).toEqual([
      'override:t-1',
      'review:t-1',
      'review:t-2',
    ]);
  });

  it('Nothing needs the user', () => {
    expect(toInboxGroups({ approval: null, override: undefined, review: [] })).toEqual([]);
  });

  it('Previewing without leaving the inbox', () => {
    expect(refOfKey('review:t-1')).toBe('t-1');
    expect(refOfKey(null)).toBeNull();
  });
});
