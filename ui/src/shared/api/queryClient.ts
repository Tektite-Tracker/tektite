import { MutationCache, QueryClient } from '@tanstack/react-query';
import { isAffectedByChange, parseTouchedRefs } from '@/shared/utils/api';

export const createQueryClient = () => {
  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: (_data, variables) => {
        const refs = parseTouchedRefs(variables);
        void client.invalidateQueries({ predicate: (query) => isAffectedByChange(query.queryKey, refs) });
      },
    }),
    defaultOptions: { queries: { retry: 1, staleTime: 5_000, refetchOnWindowFocus: true } },
  });
  return client;
};
