import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { rerunMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { Button } from '@/shared/components/Button/Button';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { useSession } from '@/shared/hooks/useSession';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { formatExitCode, formatTimestamp } from '@/domains/nodes/utils/formatters';
import { useEvidenceDetail } from '@/domains/evidence/hooks/useEvidenceDetail';
import { outputPreviewLines, selectIsCurrentCommit, selectOutputPreview } from '@/domains/evidence/utils/selectors';
import type { EvidenceRow } from '@/domains/evidence/utils/transforms';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import styles from './EvidenceDetail.module.scss';

function Output({ text }: { text: string }) {
  const { t } = useLingui();
  const [expanded, setExpanded] = useState(false);
  const preview = selectOutputPreview(text, outputPreviewLines);
  return (
    <Stack gap={2}>
      <pre className={styles.output} aria-label={t`Command output`}>
        {expanded || !preview.collapsed ? text : preview.shown}
      </pre>
      {preview.collapsed ? (
        <Button aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>
          {expanded ? t`Collapse output` : t`Show all output`}
        </Button>
      ) : null}
    </Stack>
  );
}

function CommitInfo({ commit, head }: { commit: string; head: string }) {
  const current = selectIsCurrentCommit(head, commit);
  return commit ? (
    <p>
      <Text as="code" size="sm" mono>
        {commit}
      </Text>{' '}
      <Text tone="muted" size="sm">
        {current ? <Trans>This is the current commit</Trans> : <Trans>Not the current commit</Trans>}
      </Text>
    </p>
  ) : (
    <Text as="p" tone="muted">
      <Trans>No commit recorded</Trans>
    </Text>
  );
}

function Staleness({ row, files }: { row: EvidenceRow; files: readonly string[] }) {
  const { t } = useLingui();
  const commits = row.stale?.commits.join(', ') ?? '';
  return (
    <Stack as="section" gap={2} aria-label={t`Staleness`}>
      <Text as="h3">
        <Trans>Staleness</Trans>
      </Text>
      {files.length === 0 ? (
        <Text as="p" tone="muted">
          <Trans>This evidence lists no files, so staleness cannot be judged.</Trans>
        </Text>
      ) : row.stale ? (
        <Text as="p" tone="warning" size="sm">
          <Trans>Possibly stale: later commits touched its files ({commits}).</Trans>
        </Text>
      ) : (
        <Text as="p" tone="muted">
          <Trans>No later commit touched its files.</Trans>
        </Text>
      )}
    </Stack>
  );
}

function Rerun({ nodeRef }: { nodeRef: string }) {
  const session = useSession();
  const rerun = useMutation(rerunMutation());
  return (
    <Stack start>
      <Button
        isDisabled={!session.allowRun || rerun.isPending}
        onPress={() => rerun.mutate({ path: { ref: nodeRef }, body: {} })}
      >
        <Trans>Rerun</Trans>
      </Button>
      {session.allowRun ? null : (
        <Text as="p" tone="muted">
          <Trans>Running commands is off. Start the server with tektite serve --allow-run to enable it.</Trans>
        </Text>
      )}
      {rerun.error ? <ActionError error={rerun.error} /> : null}
    </Stack>
  );
}

export function EvidenceDetail({ row }: { row: EvidenceRow }) {
  const { t } = useLingui();
  const session = useSession();
  const detail = useEvidenceDetail(row.item.ref);
  const { item } = row;
  const code = formatExitCode(item.exit_code);
  const when = formatTimestamp(item.at);
  const ticket = row.ticket.title;
  const actor = item.actor;

  return (
    <Stack gap={4}>
      <Text as="h2" size="lg">
        {item.claim || item.title}
      </Text>
      <Text as="p" tone="muted" size="sm">
        <Trans>
          Exit code {code} · {actor} · {when}
        </Trans>
      </Text>
      <p>
        <Link to="/nodes/$ref" params={{ ref: row.ticket.ref }}>
          {ticket}
        </Link>
      </p>
      {item.command ? (
        <Text as="code" size="sm" mono>
          {item.command}
        </Text>
      ) : null}
      <Stack as="section" gap={2} aria-label={t`Commit`}>
        <Text as="h3">
          <Trans>Commit</Trans>
        </Text>
        <CommitInfo commit={item.commit} head={session.commit} />
      </Stack>
      <Stack as="section" gap={2} aria-label={t`Output`}>
        <Text as="h3">
          <Trans>Output</Trans>
        </Text>
        {detail.output.isError ? (
          <ErrorState error={detail.output.error} onRetry={() => void detail.output.refetch()} />
        ) : typeof detail.output.data === 'string' ? (
          <Output text={detail.output.data} />
        ) : (
          <SkeletonBlock lines={4} />
        )}
      </Stack>
      <Staleness row={row} files={detail.files} />
      <Rerun nodeRef={item.ref} />
    </Stack>
  );
}
