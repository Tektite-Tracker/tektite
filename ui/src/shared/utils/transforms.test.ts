import { describe, expect, it } from 'vitest';
import { moveSelection } from './transforms';

describe('moveSelection', () => {
  it('Moving through a list', () => {
    const keys = ['a', 'b', 'c'];
    expect(moveSelection(keys, 'a', 1)).toBe('b');
    expect(moveSelection(keys, 'b', -1)).toBe('a');
    expect(moveSelection(keys, 'a', -1)).toBe('a');
    expect(moveSelection(keys, 'c', 1)).toBe('c');
    expect(moveSelection(keys, null, 1)).toBe('a');
    expect(moveSelection(keys, 'zzz', -1)).toBe('c');
    expect(moveSelection([], 'a', 1)).toBeNull();
  });
});
