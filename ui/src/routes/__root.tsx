import { createRootRoute, Outlet } from '@tanstack/react-router';
import { AppFrame } from '@/shared/components/AppFrame/AppFrame';
import { ConnectionGate } from '@/shared/connection/ConnectionGate';

export const Route = createRootRoute({
  component: () => (
    <ConnectionGate>
      <AppFrame>
        <Outlet />
      </AppFrame>
    </ConnectionGate>
  ),
});
