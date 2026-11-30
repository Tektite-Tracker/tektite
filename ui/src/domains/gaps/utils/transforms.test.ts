import { describe, expect, it } from 'vitest';
import { filterClosed } from './filters';
import { closeItemSchema, parseCloseItem, parseGapsSearch } from './parsers';
import { toGapRows } from './transforms';

const listItem = (ref: string, status = 'open', blockedBy: string[] = []) =>
  ({ ref, title: ref, status, blocked_by: blockedBy }) as never;

const host = (ref: string, items: object[], evidence: object[] = []) =>
  ({ ref, title: ref, open_items: items, evidence }) as never;

describe('gap rows', () => {
  it('What a gap blocks', () => {
    const rows = toGapRows(
      [listItem('g1')],
      [host('t3', [{ block: 'b1', text: 'cover retries', closed: false }])],
      [listItem('t1', 'open', ['g1']), listItem('t2', 'open', ['g1']), listItem('t4')],
    );
    expect(rows[0]?.blocks.map((node) => node.ref)).toEqual(['t1', 't2']);
    expect(rows[1]).toMatchObject({ kind: 'item', host: { ref: 't3' }, blocks: [{ ref: 't3' }] });
  });

  it('Closed gaps', () => {
    const rows = toGapRows(
      [listItem('g1'), listItem('g2', 'done')],
      [host('t', [{ block: 'b', text: 'x', closed: true }])],
      [],
    );
    expect(filterClosed(rows, false).map((row) => row.key)).toEqual(['gap:g1']);
    expect(filterClosed(rows, true)).toHaveLength(3);
  });

  it('Closing an open item with evidence', () => {
    const rows = toGapRows(
      [],
      [
        host(
          't',
          [{ block: 'b', text: 'x', closed: false }],
          [
            { ref: 'e1', title: 'e1', claim: 'works', exit_code: 0 },
            { ref: 'e2', title: 'e2', claim: '', exit_code: 1 },
          ],
        ),
      ],
      [],
    );
    expect(rows[0]?.passing).toEqual([{ ref: 'e1', title: 'works' }]);
    expect(parseCloseItem({ evidence: ' e1 ' })).toBe('e1');
  });

  it('Closing an open item without evidence', () => {
    expect(parseCloseItem({ evidence: '' })).toBeNull();
    expect(closeItemSchema.safeParse({ evidence: '' }).success).toBe(false);
  });

  it('Filtering', () => {
    expect(parseGapsSearch({ under: ' s1 ', closed: 'true' })).toEqual({ under: 's1', closed: true });
    expect(parseGapsSearch({ under: '', closed: 'no' })).toEqual({ under: undefined, closed: undefined });
  });
});
