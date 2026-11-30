import { useQuery } from '@tanstack/react-query';
import { explainPolicyOptions, showPolicyOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { toGateRows } from '@/domains/policy/utils/transforms';

export function usePolicy(node: string | undefined) {
  const policy = useQuery(showPolicyOptions());
  const ref = node ?? '';
  const explained = useQuery({ ...explainPolicyOptions({ path: { ref } }), enabled: ref !== '' });
  return {
    policy: policy.data,
    rows: toGateRows(policy.data?.gates, ref !== '' ? explained.data?.gates : null),
    diagnostics: [...(policy.data?.warnings ?? [])],
    isPending: policy.isPending,
    error: policy.error,
    explainError: ref !== '' ? explained.error : null,
    explaining: ref !== '' && explained.isPending,
    refetch: () => void policy.refetch(),
  };
}
