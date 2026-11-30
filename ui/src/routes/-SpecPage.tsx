import { useParams } from '@tanstack/react-router';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { MasterDetail } from '@/shared/components/MasterDetail/MasterDetail';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { NodeSide } from '@/domains/nodes/components/NodeSide';
import { useNode } from '@/domains/nodes/hooks/useNode';
import { SpecOverview } from '@/domains/specs/components/SpecOverview';
import { useSpec } from '@/domains/specs/hooks/useSpec';

export function SpecPage() {
  const { ref } = useParams({ from: '/specs/$ref' });
  const spec = useSpec(ref);
  const { gates } = useNode(ref);

  return spec.doc.isError ? (
    <ErrorState error={spec.doc.error} onRetry={() => void spec.doc.refetch()} />
  ) : spec.doc.data ? (
    <MasterDetail
      master={<SpecOverview doc={spec.doc.data} nodes={spec.nodes} approvals={spec.approvals} />}
      detail={<NodeSide doc={spec.doc.data} gates={gates} />}
      detailLabel={spec.doc.data.title}
    />
  ) : (
    <SkeletonBlock lines={8} />
  );
}
