import { useQuery } from '@tanstack/react-query';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { toSpecRollups } from '@/domains/specs/utils/transforms';

export function useSpecs(archived: boolean | undefined) {
  const nodes = useQuery(listNodesOptions({ query: { archived } }));
  const awaiting = useQuery(listNodesOptions({ query: { needs: 'approval', archived } }));
  const waiting = new Set((awaiting.data ?? []).map((node) => node.ref));
  return {
    rollups: toSpecRollups(nodes.data ?? [], waiting),
    isPending: nodes.isPending,
    error: nodes.error,
    refetch: () => void nodes.refetch(),
  };
}
