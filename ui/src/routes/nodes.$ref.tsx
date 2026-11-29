import { createFileRoute } from '@tanstack/react-router';
import { NodeBreadcrumbs } from '@/domains/nodes/components/NodeBreadcrumbs';

export const Route = createFileRoute('/nodes/$ref')({
  staticData: { header: NodeBreadcrumbs },
  component: () => null,
});
