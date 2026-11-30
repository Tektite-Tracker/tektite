import { useQuery } from '@tanstack/react-query';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import type { WorkFilters } from '@/domains/work/utils/parsers';

export type Lookup = ReadonlyMap<string, { title: string }>;

export function useWork(filters: WorkFilters) {
  const items = useQuery(
    listNodesOptions({
      query: {
        status: filters.status,
        kind: filters.kind,
        priority: filters.priority,
        label: filters.label,
        under: filters.under,
        blocked: filters.blocked,
        archived: filters.archived,
        superseded: filters.superseded,
      },
    }),
  );
  const everything = useQuery(listNodesOptions({ query: { superseded: true } }));
  const lookup: Lookup = new Map((everything.data ?? []).map((node) => [node.ref, { title: node.title }]));
  const rows: ListItem[] = items.data ?? [];
  return { rows, lookup, isPending: items.isPending, error: items.error, refetch: () => void items.refetch() };
}
