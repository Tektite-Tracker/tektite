import { useQuery } from '@tanstack/react-query';
import { listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { toCrumbs } from '@/domains/nodes/utils/transforms';
import { Breadcrumbs } from '@/shared/navigation/Breadcrumbs';

export function NodeBreadcrumbs({ params }: { params: Record<string, string> }) {
  const node = useQuery(showNodeOptions({ path: { ref: params.ref ?? '' } }));
  const all = useQuery(listNodesOptions({ query: { superseded: true } }));
  if (!node.data) return null;
  const titles = new Map((all.data ?? []).map((item) => [item.ref, item.title]));
  return <Breadcrumbs crumbs={toCrumbs(node.data, node.data.ancestors ?? [], titles)} />;
}
