import { useQuery } from '@tanstack/react-query';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { BoardFilters } from '@/domains/board/utils/parsers';

export function useBoard(filters: BoardFilters) {
  const tickets = useQuery(listNodesOptions({ query: { kind: 'ticket', under: filters.under } }));
  return {
    cards: tickets.data ?? [],
    isPending: tickets.isPending,
    error: tickets.error,
    refetch: () => void tickets.refetch(),
  };
}
