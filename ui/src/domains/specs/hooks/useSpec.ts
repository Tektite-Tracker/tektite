import { useQueries, useQuery } from '@tanstack/react-query';
import { listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { isPlan } from '@/domains/specs/utils/predicates';
import { selectApprovalState } from '@/domains/nodes/utils/selectors';

export function useSpec(ref: string) {
  const doc = useQuery(showNodeOptions({ path: { ref } }));
  const under = useQuery(listNodesOptions({ query: { under: ref } }));
  const nodes = under.data ?? [];
  const plans = useQueries({
    queries: nodes.filter(isPlan).map((plan) => showNodeOptions({ path: { ref: plan.ref } })),
  });
  const approvals = new Map(
    plans.flatMap((plan) =>
      plan.data ? [[plan.data.ref, selectApprovalState(plan.data.approvals, plan.data.revision)] as const] : [],
    ),
  );
  return { doc, nodes, approvals };
}
