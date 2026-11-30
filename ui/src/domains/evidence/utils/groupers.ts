import type { EvidenceRow } from './transforms';

export const resultOrder = ['failing', 'passing', 'unknown'] as const;

export const groupByResult = (rows: readonly EvidenceRow[]) =>
  resultOrder
    .map((id) => ({ id, items: rows.filter((row) => row.result === id) }))
    .filter((group) => group.items.length > 0);
