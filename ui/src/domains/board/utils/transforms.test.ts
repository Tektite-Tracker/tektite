import { describe, expect, it } from 'vitest';
import { cardType, encodeCard, parseBoardSearch, parseDraggedCard } from './parsers';
import { selectIsMovable, selectMoveTargets } from './selectors';
import { toColumns } from './transforms';

const card = (ref: string, status: string) => ({ ref, status });

describe('board columns', () => {
  it('Columns', () => {
    const columns = toColumns([card('a', 'open'), card('b', 'dropped')], false);
    expect(columns.map((column) => column.id)).toEqual(['open', 'active', 'blocked', 'review', 'done']);
    expect(toColumns([card('b', 'dropped')], true).at(-1)).toEqual({ id: 'dropped', items: [card('b', 'dropped')] });
  });

  it('A status outside the six', () => {
    const columns = toColumns([card('a', 'parked')], false);
    expect(columns.at(-1)).toEqual({ id: 'other', items: [card('a', 'parked')] });
    expect(selectIsMovable('other')).toBe(false);
    expect(selectIsMovable('done')).toBe(true);
  });

  it('Scoping the board', () => {
    expect(parseBoardSearch({ under: 's1', dropped: 'true' })).toEqual({ under: 's1', dropped: true });
    expect(parseBoardSearch({ under: '' })).toEqual({ under: undefined, dropped: undefined });
  });

  it('Moving by keyboard', () => {
    expect(selectMoveTargets('open', false)).toEqual(['active', 'blocked', 'review', 'done']);
    expect(selectMoveTargets('open', true)).toContain('dropped');
  });

  it('Dragging a card', () => {
    expect(cardType).toBe('application/x-tektite-card');
    expect(parseDraggedCard(encodeCard('t1'))).toBe('t1');
    expect(parseDraggedCard('{"x":1}')).toBeNull();
    expect(parseDraggedCard('not json')).toBeNull();
  });
});
