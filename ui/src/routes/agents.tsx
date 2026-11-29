import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/agents')({
  component: () => (
    <h1>
      <Trans>Agents</Trans>
    </h1>
  ),
});
