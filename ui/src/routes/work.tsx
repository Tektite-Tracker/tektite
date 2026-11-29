import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/work')({
  component: () => (
    <h1>
      <Trans>Work</Trans>
    </h1>
  ),
});
