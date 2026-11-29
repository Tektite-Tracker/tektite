import type { ComponentType } from 'react';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    header?: ComponentType<{ params: Record<string, string> }>;
  }
}
