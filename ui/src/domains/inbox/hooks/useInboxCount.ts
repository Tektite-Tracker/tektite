import { useQueries } from '@tanstack/react-query';
import { listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { countDistinctRefs } from '@/domains/inbox/utils/selectors';

const needs = ['approval', 'override', 'review'] as const;

export function useInboxCount() {
  return useQueries({
    queries: needs.map((kind) => listNodesOptions({ query: { needs: kind } })),
    combine: (results) => countDistinctRefs(results.map((result) => result.data)),
  });
}
