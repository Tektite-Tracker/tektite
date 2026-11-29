import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/my-work')({
  component: () => (
    <h1>
      <Trans>My work</Trans>
    </h1>
  ),
});
