import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/board')({
  component: () => (
    <h1>
      <Trans>Board</Trans>
    </h1>
  ),
});
