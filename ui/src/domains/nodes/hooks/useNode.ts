import { useQuery } from '@tanstack/react-query';
import { explainPolicyOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { parseGates } from '@/domains/nodes/utils/parsers';

export function useNode(nodeRef: string) {
  const node = useQuery(showNodeOptions({ path: { ref: nodeRef } }));
  const policy = useQuery(explainPolicyOptions({ path: { ref: nodeRef } }));
  return { node, policy, gates: parseGates(policy.data?.gates) };
}
