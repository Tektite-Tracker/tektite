import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/views')({
  component: () => (
    <h1>
      <Trans>Views</Trans>
    </h1>
  ),
});
