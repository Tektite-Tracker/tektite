import { describe, expect, it } from 'vitest';
import { parseViews, serializeViews, toViewSearch } from './parsers';
import { selectAddress, selectFilterSummary } from './selectors';
import { toView, withRename, withView, withoutView } from './transforms';

const view = toView('1', 'Mine', 'work', { status: 'active', blocked: true });

describe('saved views', () => {
  it('Saving a view', () => {
    expect(withView([], view)).toEqual([view]);
    expect(toViewSearch({ status: 'active', under: undefined, blocked: true })).toEqual({
      status: 'active',
      blocked: true,
    });
  });

  it('Renaming and deleting', () => {
    expect(withRename([view], '1', 'Active work')[0]?.name).toBe('Active work');
    expect(withoutView([view], '1')).toEqual([]);
  });

  it('Kept on this device', () => {
    expect(parseViews(serializeViews([view]))).toEqual([view]);
    expect(parseViews(null)).toEqual([]);
    expect(parseViews('not json')).toEqual([]);
    expect(parseViews(JSON.stringify([view, { id: '', name: 'x' }, 7]))).toEqual([view]);
  });

  it('Sharing a view', () => {
    expect(selectAddress(view, 'http://localhost:5173')).toBe('http://localhost:5173/work?status=active&blocked=true');
    expect(selectAddress({ screen: 'inbox', search: {} }, 'http://x')).toBe('http://x/inbox');
  });

  it('A view that matches nothing', () => {
    expect(selectFilterSummary({ status: 'active', blocked: true })).toBe('status: active, blocked');
  });
});
