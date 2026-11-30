import { createFileRoute } from '@tanstack/react-router';
import { NodeBreadcrumbs } from '@/domains/nodes/components/NodeBreadcrumbs';
import { NodePage } from './-NodePage';

export const Route = createFileRoute('/nodes/$ref')({
  staticData: { header: NodeBreadcrumbs },
  component: NodePage,
});
