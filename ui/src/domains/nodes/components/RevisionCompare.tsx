import { Trans, useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Actor } from '@/shared/components/Actor/Actor';
import { diffRevisionsOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { RevisionDetail } from '@/shared/api/generated/types.gen';
import { DiffView } from '@/shared/components/DiffView/DiffView';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { formatTimestamp } from '@/domains/nodes/utils/formatters';
import type { Comparison } from '@/domains/nodes/utils/selectors';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

type Props = { nodeRef: string; revisions: readonly RevisionDetail[]; initial: Comparison | null };

export function RevisionList({ revisions }: { revisions: readonly RevisionDetail[] }) {
  const { t } = useLingui();
  return (
    <Stack as="ol" gap={1} aria-label={t`Revisions`}>
      {revisions.map((revision) => {
        const number = revision.number;
        return (
          <li key={number}>
            <strong>
              <Trans>Revision {number}</Trans>
            </strong>
            <Text tone="muted" size="sm">
              <Actor actor={revision.actor} /> · {formatTimestamp(revision.at)}
            </Text>
          </li>
        );
      })}
    </Stack>
  );
}

function Diff({ nodeRef, from, to }: { nodeRef: string; from: number; to: number }) {
  const diff = useQuery({
    ...diffRevisionsOptions({ path: { ref: nodeRef }, query: { from, to } }),
    enabled: from < to,
  });
  return from >= to ? (
    <Text as="p" tone="muted">
      <Trans>Pick an older and a newer revision</Trans>
    </Text>
  ) : diff.isError ? (
    <ErrorState error={diff.error} onRetry={() => void diff.refetch()} />
  ) : diff.data ? (
    <DiffView diff={diff.data.diff} />
  ) : (
    <SkeletonBlock lines={4} />
  );
}

export function RevisionDiff({ nodeRef, from, to }: { nodeRef: string; from: number; to: number }) {
  return <Diff nodeRef={nodeRef} from={from} to={to} />;
}

export function RevisionCompare({ nodeRef, revisions, initial }: Props) {
  const { t } = useLingui();
  const [picked, setPicked] = useState<Comparison | null>(null);
  const range = picked ?? initial;
  return range === null ? null : (
    <Stack gap={3}>
      <RadioGroup
        label={t`From revision`}
        value={String(range.from)}
        onChange={(from) => setPicked({ ...range, from: Number(from) })}
      >
        {revisions.map((revision) => (
          <Radio key={revision.number} value={String(revision.number)}>
            {revision.number}
          </Radio>
        ))}
      </RadioGroup>
      <RadioGroup
        label={t`To revision`}
        value={String(range.to)}
        onChange={(to) => setPicked({ ...range, to: Number(to) })}
      >
        {revisions.map((revision) => (
          <Radio key={revision.number} value={String(revision.number)}>
            {revision.number}
          </Radio>
        ))}
      </RadioGroup>
      <Diff nodeRef={nodeRef} from={range.from} to={range.to} />
    </Stack>
  );
}
