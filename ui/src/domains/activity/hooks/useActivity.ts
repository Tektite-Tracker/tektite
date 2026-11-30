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
    entries: toEntries(feed.data?.pages ?? []),
    isPending: feed.isPending,
    error: feed.error,
    hasMore: feed.hasNextPage,
    loadingMore: feed.isFetchingNextPage,
    loadMore: () => void (feed.hasNextPage && !feed.isFetchingNextPage ? feed.fetchNextPage() : undefined),
    refetch: () => void feed.refetch(),
  };
}
