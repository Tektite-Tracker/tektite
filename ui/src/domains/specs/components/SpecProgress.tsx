import { Trans } from '@lingui/react/macro';
import type { Progress } from '@/domains/specs/utils/selectors';

export function SpecProgress({ progress }: { progress: Progress }) {
  const { done, total } = progress;
  return progress.none ? (
    <Trans>No tickets yet</Trans>
  ) : (
    <Trans>
      {done} of {total} done
    </Trans>
  );
}
