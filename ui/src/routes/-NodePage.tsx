import { useParams } from '@tanstack/react-router';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { PlanApproval } from '@/domains/nodes/components/PlanApproval';
import { NodeBody } from '@/domains/nodes/components/NodeBody';
import { NodeSide } from '@/domains/nodes/components/NodeSide';
import { NodeTabs } from '@/domains/nodes/components/NodeTabs';
import { useNode } from '@/domains/nodes/hooks/useNode';

export function NodePage() {
  const { ref } = useParams({ from: '/nodes/$ref' });
  const { node, gates } = useNode(ref);

  return node.isError ? (
    <ErrorState error={node.error} onRetry={() => void node.refetch()} />
  ) : node.data ? (
    <MasterDetail
      master={
        <>
          <NodeBody doc={node.data} />
          {node.data.kind === 'plan' ? <PlanApproval key={ref} doc={node.data} /> : null}
          <NodeTabs doc={node.data} />
        </>
      }
      detail={<NodeSide doc={node.data} gates={gates} />}
      detailLabel={node.data.title}
    />
  ) : (
    <SkeletonBlock lines={8} />
  );
}
