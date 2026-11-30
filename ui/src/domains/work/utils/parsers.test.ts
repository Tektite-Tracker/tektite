import { describe, expect, it } from 'vitest';
import { hasFilters, parseCreateTicketForm, parseWorkSearch, toWorkSearch, type WorkFilters } from './parsers';

describe('parseWorkSearch', () => {
  it('Filtering by status, priority, kind and label', () => {
    expect(parseWorkSearch({ status: 'active', priority: 'high,low,urgent', kind: 'ticket', label: 'ui,api' })).toEqual(
      { status: 'active', priority: ['high', 'low'], kind: 'ticket', label: ['ui', 'api'] },
    );
    expect(parseWorkSearch({ status: 'weird', kind: 'x' })).toEqual({});
  });

  it('Filters survive a reload', () => {
    const filters: WorkFilters = { status: 'open', priority: ['high'], blocked: true, archived: true, under: 'plan-1' };
    expect(parseWorkSearch(toWorkSearch(filters) as Record<string, unknown>)).toEqual(filters);
    expect(parseWorkSearch({ blocked: 'true', superseded: 'true' })).toEqual({ blocked: true, superseded: true });
  });

  it('Clearing filters', () => {
    expect(hasFilters({})).toBe(false);
    expect(hasFilters({ label: [] })).toBe(false);
    expect(hasFilters({ blocked: true })).toBe(true);
  });
});

describe('parseCreateTicketForm', () => {
  it('A title is required', () => {
    expect(parseCreateTicketForm({ title: ' Fix it ' })).toMatchObject({ success: true, data: { title: 'Fix it' } });
    expect(parseCreateTicketForm({ title: '' }).success).toBe(false);
  });
});
