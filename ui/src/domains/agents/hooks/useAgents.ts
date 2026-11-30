import { useQueries, useQuery } from '@tanstack/react-query';
import { listEventsOptions, listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { toActorRows, toTouchedRefs } from '@/domains/agents/utils/transforms';

const eventLimit = 500;

export function useAgents() {
  const events = useQuery(listEventsOptions({ query: { limit: eventLimit } }));
  const tickets = useQuery(listNodesOptions({ query: { kind: 'ticket' } }));
  const list = events.data?.events ?? [];
  const docs = useQueries({ queries: toTouchedRefs(list).map((ref) => showNodeOptions({ path: { ref } })) });
  const loaded = docs.flatMap((doc) => (doc.data ? [doc.data] : []));
  return {
    rows: toActorRows(list, tickets.data ?? [], loaded),
    isPending: events.isPending || tickets.isPending,
    error: events.error ?? tickets.error ?? docs.find((doc) => doc.error)?.error ?? null,
    refetch: () => [events, tickets, ...docs].forEach((query) => void query.refetch()),
  };
}
