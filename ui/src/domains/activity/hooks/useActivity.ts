import { useInfiniteQuery } from '@tanstack/react-query';
import { listEventsInfiniteOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ActivityFilters } from '@/domains/activity/utils/parsers';
import { toEntries } from '@/domains/activity/utils/transforms';

const pageSize = 50;

export function useActivity(filters: ActivityFilters) {
  const feed = useInfiniteQuery({
    ...listEventsInfiniteOptions({
      query: { actor: filters.actor, kind: filters.kind, type: filters.type, ancestor: filters.under, limit: pageSize },
    }),
    initialPageParam: {},
    getNextPageParam: (last) => last.cursor || undefined,
  });
  return {
    ...feed,
    entries: toEntries(feed.data?.pages ?? []),
    loadMore: () => void (feed.hasNextPage && !feed.isFetchingNextPage ? feed.fetchNextPage() : undefined),
  };
}
