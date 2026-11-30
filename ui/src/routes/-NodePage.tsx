import { useParams } from '@tanstack/react-router';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { NodeBody } from '@/domains/nodes/components/NodeBody';
import { NodeSide } from '@/domains/nodes/components/NodeSide';
import { NodeTabs } from '@/domains/nodes/components/NodeTabs';
import { useNode } from '@/domains/nodes/hooks/useNode';

export function NodePage() {
  const { ref } = useParams({ from: '/nodes/$ref' });
  const { node, gates } = useNode(ref);

  if (node.isError) return <ErrorState error={node.error} onRetry={() => void node.refetch()} />;
  if (!node.data) return <SkeletonBlock lines={8} />;

  return <MasterDetail master={
        <>
          <NodeBody doc={node.data} />
          <NodeTabs doc={node.data} />
        </>
      } detail={<NodeSide doc={node.data} gates={gates} />} detailLabel={node.data.title} />;
}
