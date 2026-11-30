import { describe, expect, it } from 'vitest';
import { parseActivitySearch } from './parsers';
import { toEntries } from './transforms';

const event = (id: string) => ({ id, type: 'claim', actor: 'a', at: '', ref: 'r', kind: 'ticket', path: '' });

describe('activity feed', () => {
  it('Loading more', () => {
    const entries = toEntries([
      { events: [event('3'), event('2')] },
      { events: [event('2'), event('1')] },
      { events: null },
    ]);
    expect(entries.map((entry) => entry.id)).toEqual(['3', '2', '1']);
  });

  it('By actor, node kind and event type', () => {
    expect(parseActivitySearch({ actor: ' human:ana ', kind: 'ticket', type: 'note' })).toEqual({
      actor: 'human:ana',
      kind: 'ticket',
      type: 'note',
      under: undefined,
    });
    expect(parseActivitySearch({ kind: 'nope', actor: '' })).toEqual({
      actor: undefined,
      kind: undefined,
      type: undefined,
      under: undefined,
    });
  });
});
