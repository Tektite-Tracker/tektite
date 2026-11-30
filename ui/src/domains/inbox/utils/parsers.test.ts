import { describe, expect, it } from 'vitest';
import { parseInboxSearch, toInboxSearch } from './parsers';

describe('parseInboxSearch', () => {
  it('Filtering by kind, label or ancestor', () => {
    expect(parseInboxSearch({ kind: 'plan', label: 'ui, urgent', under: 'uploads-j99' })).toEqual({
      kind: 'plan',
      label: ['ui', 'urgent'],
      under: 'uploads-j99',
    });
    expect(parseInboxSearch({ kind: 'nonsense', label: ' ', under: 4 })).toEqual({});
    expect(toInboxSearch({ kind: 'plan', label: ['a', 'b'] })).toEqual({
      kind: 'plan',
      label: 'a,b',
      under: undefined,
    });
  });
});
