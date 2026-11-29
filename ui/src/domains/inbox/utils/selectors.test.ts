import { describe, expect, it } from 'vitest';
import { countDistinctRefs } from './selectors';

describe('countDistinctRefs', () => {
  it('The inbox shows how many items need the user', () => {
    const lists = [[{ ref: 'plan-1' }], [{ ref: 'ticket-2' }], [{ ref: 'ticket-2' }, { ref: 'ticket-3' }], undefined];
    expect(countDistinctRefs(lists)).toBe(3);
    expect(countDistinctRefs([])).toBe(0);
  });
});
