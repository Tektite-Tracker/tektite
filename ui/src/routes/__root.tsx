import { createRootRoute, Outlet } from '@tanstack/react-router';
import { ConnectionGate } from '@/shared/connection/ConnectionGate';

export const Route = createRootRoute({
  component: () => (
    <ConnectionGate>
      <Outlet />
    </ConnectionGate>
  ),
});
