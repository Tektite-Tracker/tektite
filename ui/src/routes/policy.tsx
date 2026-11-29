import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/policy')({
  component: () => (
    <h1>
      <Trans>Policy</Trans>
    </h1>
  ),
});
