import type { GapRow } from './transforms';

export const groupByKind = (rows: readonly GapRow[]) =>
  (['gap', 'item'] as const)
    .map((id) => ({ id, items: rows.filter((row) => row.kind === id) }))
    .filter((group) => group.items.length > 0);
