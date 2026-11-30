import { useQueries, useQuery } from '@tanstack/react-query';
import { listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { filterClosed } from '@/domains/gaps/utils/filters';
import type { GapsFilters } from '@/domains/gaps/utils/parsers';
import { toGapRows } from '@/domains/gaps/utils/transforms';

const hostKinds = ['spec', 'plan', 'ticket', 'decision'];

export function useGaps(filters: GapsFilters) {
  const gaps = useQuery(listNodesOptions({ query: { kind: 'gap', under: filters.under } }));
  const scope = useQuery(listNodesOptions({ query: { under: filters.under } }));
  const everything = useQuery(listNodesOptions({}));
  const hostRefs = (scope.data ?? []).filter((node) => hostKinds.includes(node.kind)).map((node) => node.ref);
  const docs = useQueries({ queries: hostRefs.map((ref) => showNodeOptions({ path: { ref } })) });
  const hosts = docs.flatMap((doc) => (doc.data ? [doc.data] : []));
  const rows = toGapRows(gaps.data ?? [], hosts, everything.data ?? []);
  return {
    rows: filterClosed(rows, filters.closed === true),
    isPending: gaps.isPending || scope.isPending || docs.some((doc) => doc.isPending),
    error: gaps.error ?? scope.error ?? everything.error ?? docs.find((doc) => doc.error)?.error ?? null,
    refetch: () => [gaps, scope, everything, ...docs].forEach((query) => void query.refetch()),
  };
}
