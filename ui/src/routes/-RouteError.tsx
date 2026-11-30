import type { ErrorComponentProps } from '@tanstack/react-router';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';

export function RouteError({ error, reset }: ErrorComponentProps) {
  return <ErrorState error={error} onRetry={reset} />;
}
