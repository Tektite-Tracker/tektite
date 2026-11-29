import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/evidence')({
  component: () => (
    <h1>
      <Trans>Evidence</Trans>
    </h1>
  ),
});
