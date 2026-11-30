import { describe, expect, it } from 'vitest';
import { and, chunks, not, or, partition, pipe } from './fp';

const even = (value: number) => value % 2 === 0;
const big = (value: number) => value > 2;

describe('predicate combinators', () => {
  it('combines predicates with and, or and not', () => {
    expect([1, 2, 3, 4].filter(and(even, big))).toEqual([4]);
    expect([1, 2, 3, 4].filter(or(even, big))).toEqual([2, 3, 4]);
    expect([1, 2, 3, 4].filter(not(even))).toEqual([1, 3]);
    expect(and<number>()(1)).toBe(true);
    expect(or<number>()(1)).toBe(false);
  });
});

describe('partition', () => {
  it('splits items into matching and the rest', () => {
    expect(partition([1, 2, 3, 4], even)).toEqual([
      [2, 4],
      [1, 3],
    ]);
    expect(partition([], even)).toEqual([[], []]);
  });
});

describe('chunks', () => {
  it('splits items into fixed size groups', () => {
    expect(chunks([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunks([], 2)).toEqual([]);
    expect(chunks([1, 2], 0)).toEqual([]);
  });
});

describe('pipe', () => {
  it('applies steps left to right', () => {
    expect(
      pipe<number>(
        (value) => value + 1,
        (value) => value * 2,
      )(3),
    ).toBe(8);
  });
});
