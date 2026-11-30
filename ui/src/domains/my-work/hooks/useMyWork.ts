import { useQuery } from '@tanstack/react-query';
import {
  listEventsOptions,
  listNodesOptions,
  nextNodesOptions,
} from '@/shared/api/generated/@tanstack/react-query.gen';
import { parseApiError } from '@/shared/utils/api';
import { useSession } from '@/shared/hooks/useSession';
import { toWorkGroups, type WorkGroup } from '@/domains/my-work/utils/transforms';

type MyWork = { groups: WorkGroup[]; isPending: boolean; error: unknown; refetch: () => void };

export function useMyWork(): MyWork {
  const { actor } = useSession();
  const nodes = useQuery(listNodesOptions());
  const events = useQuery({ ...listEventsOptions({ query: { actor, limit: 100 } }), enabled: actor !== '' });
  const next = useQuery(nextNodesOptions({ query: { limit: 5 } }));

  const nextError = next.error && parseApiError(next.error).kind === 'not_found' ? null : next.error;
  const error = nodes.error ?? events.error ?? nextError;
  const pending = nodes.isPending || (next.isPending && !next.isError) || (actor !== '' && events.isPending);
  const groups = toWorkGroups({
    nodes: nodes.data ?? [],
    events: events.data?.events ?? [],
    next: next.data ?? [],
    actor,
  });

  return {
    groups,
    isPending: pending && !error,
    error,
    refetch: () => {
      void nodes.refetch();
      void events.refetch();
      void next.refetch();
    },
  };
}
