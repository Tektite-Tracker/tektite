import { useQueries, useQuery } from '@tanstack/react-query';
import { checkOptions, listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { filterEvidence } from '@/domains/evidence/utils/filters';
import type { EvidenceFilters } from '@/domains/evidence/utils/parsers';
import { toEvidenceRows, toStaleByRef } from '@/domains/evidence/utils/transforms';

export function useEvidence(filters: EvidenceFilters) {
  const nodes = useQuery(listNodesOptions({ query: { kind: 'evidence' } }));
  const check = useQuery(checkOptions({ query: { stale: true } }));
  const tickets = [...new Set((nodes.data ?? []).map((node) => node.parent).filter(Boolean))];
  const docs = useQueries({ queries: tickets.map((ref) => showNodeOptions({ path: { ref } })) });
  const loaded = docs.flatMap((doc) => (doc.data ? [doc.data] : []));
  const rows = toEvidenceRows(loaded, toStaleByRef(check.data?.problems));
  const pending = nodes.isPending || docs.some((doc) => doc.isPending);
  const error = nodes.error ?? docs.find((doc) => doc.error)?.error ?? null;
  return {
    all: rows,
    rows: filterEvidence(rows, filters),
    isPending: pending,
    error,
    refetch: () => [nodes, check, ...docs].forEach((query) => void query.refetch()),
    staleKnown: check.isSuccess,
  };
}
