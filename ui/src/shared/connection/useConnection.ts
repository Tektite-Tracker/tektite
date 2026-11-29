import { useQuery } from '@tanstack/react-query';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { StatusBody } from '@/shared/api/generated/types.gen';
import { isCompatibleApiVersion } from '@/shared/utils/predicates';

export type Connection =
  | { state: 'connecting' }
  | { state: 'connected'; status: StatusBody }
  | { state: 'incompatible'; status: StatusBody }
  | { state: 'unreachable'; retry: () => void };

const statusPollMs = 10_000;

export function useConnection(): Connection {
  const query = useQuery({ ...statusOptions(), retry: false, refetchInterval: statusPollMs });
  if (query.isError) return { state: 'unreachable', retry: () => void query.refetch() };
  if (!query.data) return { state: 'connecting' };
  return isCompatibleApiVersion(query.data.api_version) ? { state: 'connected', status: query.data } : { state: 'incompatible', status: query.data };
}
