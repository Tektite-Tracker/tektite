import { useQueries } from '@tanstack/react-query';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { needs, toInboxGroups, type InboxGroup } from '@/domains/inbox/utils/transforms';
import type { InboxFilters } from '@/domains/inbox/utils/parsers';

type Inbox = { groups: InboxGroup<ListItem>[]; isPending: boolean; error: unknown; refetch: () => void };

export function useInbox(filters: InboxFilters): Inbox {
  return useQueries({
    queries: needs.map((need) =>
      listNodesOptions({ query: { needs: need, kind: filters.kind, label: filters.label, under: filters.under } }),
    ),
    combine: (results): Inbox => ({
      groups: toInboxGroups({ approval: results[0]?.data, override: results[1]?.data, review: results[2]?.data }),
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.isError)?.error,
      refetch: () => results.forEach((result) => void result.refetch()),
    }),
  });
}
