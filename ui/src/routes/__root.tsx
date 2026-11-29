import { createRootRoute } from '@tanstack/react-router';
import { ConnectionGate } from '@/shared/connection/ConnectionGate';
import { NotFound } from './-NotFound';
import { Shell } from './-Shell';

export const Route = createRootRoute({
  component: () => (
    <ConnectionGate>
      <Shell />
    </ConnectionGate>
  ),
  notFoundComponent: NotFound,
});
