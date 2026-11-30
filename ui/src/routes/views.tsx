import { createFileRoute } from '@tanstack/react-router';
import { ViewsPage } from './-ViewsPage';

export const Route = createFileRoute('/views')({
  component: ViewsPage,
});
