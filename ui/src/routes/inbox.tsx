import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/inbox')({
  component: () => (
    <h1>
      <Trans>Inbox</Trans>
    </h1>
  ),
});
