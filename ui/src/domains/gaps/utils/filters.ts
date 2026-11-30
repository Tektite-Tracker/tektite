import type { GapRow } from './transforms';

export const filterClosed = (rows: readonly GapRow[], showClosed: boolean): GapRow[] =>
  showClosed ? [...rows] : rows.filter((row) => !row.closed);
