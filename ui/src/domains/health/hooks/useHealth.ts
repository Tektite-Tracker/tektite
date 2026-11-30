import { useQuery } from '@tanstack/react-query';
import { checkOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { mergeStale } from '@/domains/health/utils/transforms';

export function useHealth(includeStale: boolean) {
  const base = useQuery(checkOptions({ query: {} }));
  const stale = useQuery({ ...checkOptions({ query: { stale: true } }), enabled: includeStale });
  return {
    ...base,
    problems: includeStale ? mergeStale(base.data?.problems, stale.data?.problems) : (base.data?.problems ?? []),
    staleRunning: includeStale && stale.isPending,
    error: base.error ?? stale.error ?? null,
  };
}
