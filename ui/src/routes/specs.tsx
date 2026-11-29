import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/specs')({
  component: () => (
    <h1>
      <Trans>Specs</Trans>
    </h1>
  ),
});
