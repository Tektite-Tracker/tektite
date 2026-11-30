import { useQuery } from '@tanstack/react-query';
import { statusOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { isCompatibleApiVersion } from '@/domains/shell/utils/predicates';

const statusPollMs = 10_000;

export function useConnection() {
  const query = useQuery({ ...statusOptions(), retry: false, refetchInterval: statusPollMs });
  const status = query.data;
  const unreachable = query.isError;
  const compatible = status !== undefined && isCompatibleApiVersion(status.api_version);

  return {
    status,
    retry: () => void query.refetch(),
    unreachable,
    connecting: !unreachable && status === undefined,
    incompatible: !unreachable && status !== undefined && !compatible,
    connected: !unreachable && compatible,
  };
}
