import { createRootRoute } from '@tanstack/react-router';
import { CommandRegistryProvider } from '@/shared/components/CommandRegistry/CommandRegistry';
import { ConnectionGate } from '@/domains/shell/components/ConnectionGate';
import { Shell } from '@/domains/shell/components/Shell';
import { NotFound } from './-NotFound';
import { RouteError } from './-RouteError';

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
