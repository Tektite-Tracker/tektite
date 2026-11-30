import { createFileRoute } from '@tanstack/react-router';
import { NodeBreadcrumbs } from '@/domains/nodes/components/NodeBreadcrumbs';
import { SpecPage } from './-SpecPage';

export const Route = createFileRoute('/specs/$ref')({
  staticData: { header: NodeBreadcrumbs },
  component: SpecPage,
});
