import type { EvidenceFilters } from './parsers';
import type { EvidenceRow } from './transforms';

export const filterEvidence = (rows: readonly EvidenceRow[], filters: EvidenceFilters): EvidenceRow[] =>
  rows.filter(
    (row) =>
      (filters.ticket === undefined || row.ticket.ref === filters.ticket) &&
      (filters.spec === undefined || row.specs.includes(filters.spec)) &&
      (filters.result === undefined || row.result === filters.result),
  );
