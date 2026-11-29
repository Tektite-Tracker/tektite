import { createRootRoute } from '@tanstack/react-router';
import { CommandRegistryProvider } from '@/shared/commands/CommandRegistry';
import { ConnectionGate } from '@/shared/connection/ConnectionGate';
import { NotFound } from './-NotFound';
import { RouteError } from './-RouteError';
import { Shell } from './-Shell';

export const Route = createRootRoute({
  component: () => (
    <ConnectionGate>
      <CommandRegistryProvider>
        <Shell />
      </CommandRegistryProvider>
    </ConnectionGate>
  ),
  notFoundComponent: NotFound,
  errorComponent: RouteError,
});
