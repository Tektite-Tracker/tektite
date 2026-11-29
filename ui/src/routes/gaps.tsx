import { Trans } from '@lingui/react/macro';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/gaps')({
  component: () => (
    <h1>
      <Trans>Gaps</Trans>
    </h1>
  ),
});
