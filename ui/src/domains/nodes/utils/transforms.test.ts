import { describe, expect, it } from 'vitest';
import { toCrumbs } from './transforms';

describe('toCrumbs', () => {
  it('Breadcrumbs follow the parent chain', () => {
    const titles = new Map([
      ['spec-1', 'The spec'],
      ['plan-2', 'The plan'],
    ]);
    expect(toCrumbs({ ref: 'ticket-3', title: 'The ticket' }, ['plan-2', 'spec-1'], titles)).toEqual([
      { ref: 'spec-1', label: 'The spec' },
      { ref: 'plan-2', label: 'The plan' },
      { label: 'The ticket' },
    ]);
  });

  it('falls back to the reference when a title is unknown', () => {
    expect(toCrumbs({ ref: 'a-1', title: 'A' }, ['gone-9'], new Map())).toEqual([
      { ref: 'gone-9', label: 'gone-9' },
      { label: 'A' },
    ]);
  });
});
