import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/health')({
  component: () => (
    <h1>
      <Trans>Health</Trans>
    </h1>
  ),
});
