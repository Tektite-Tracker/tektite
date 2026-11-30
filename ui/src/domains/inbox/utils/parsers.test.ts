import { describe, expect, it } from 'vitest';
import { parseInboxSearch, parseOverrideForm, toInboxSearch } from './parsers';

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

describe('parseOverrideForm', () => {
  it('A reason is required', () => {
    expect(parseOverrideForm({ reason: ' ship it ' })).toMatchObject({ success: true, data: { reason: 'ship it' } });
    expect(parseOverrideForm({ reason: '' }).success).toBe(false);
  });
});
