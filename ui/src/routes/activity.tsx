import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/activity')({
  component: () => (
    <h1>
      <Trans>Activity</Trans>
    </h1>
  ),
});
