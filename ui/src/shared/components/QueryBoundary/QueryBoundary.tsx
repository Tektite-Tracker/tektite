import type { ReactNode } from 'react';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';

type Result<T> = { data: T | undefined; error: unknown; isPending: boolean; isError: boolean; refetch: () => unknown };

type Props<T> = {
  query: Result<T>;
  loading?: ReactNode;
  isEmpty?: (data: T) => boolean;
  empty: { title: string; hint?: string; action?: { label: string; onPress: () => void } };
  children: (data: T) => ReactNode;
};

export function QueryBoundary<T>({ query, loading = <SkeletonRows />, isEmpty, empty, children }: Props<T>) {
  return query.isError ? (
    <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  ) : query.isPending || query.data === undefined ? (
    loading
  ) : isEmpty?.(query.data) ? (
    <EmptyState {...empty} />
  ) : (
    children(query.data)
  );
}
