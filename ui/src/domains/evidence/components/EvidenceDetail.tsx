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
import styles from './Evidence.module.scss';

function Output({ text }: { text: string }) {
  const { t } = useLingui();
  const [expanded, setExpanded] = useState(false);
  const preview = selectOutputPreview(text, outputPreviewLines);
  return (
    <div className={styles.section}>
      <pre className={styles.output} aria-label={t`Command output`}>
        {expanded || !preview.collapsed ? text : preview.shown}
      </pre>
      {preview.collapsed ? (
        <Button aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>
          {expanded ? t`Collapse output` : t`Show all output`}
        </Button>
      ) : null}
    </div>
  );
}

function CommitInfo({ commit, head }: { commit: string; head: string }) {
  const current = selectIsCurrentCommit(head, commit);
  return commit ? (
    <p>
      <code className={styles.code}>{commit}</code>{' '}
      <span className={styles.meta}>
        {current ? <Trans>This is the current commit</Trans> : <Trans>Not the current commit</Trans>}
      </span>
    </p>
  ) : (
    <p className={styles.muted}>
      <Trans>No commit recorded</Trans>
    </p>
  );
}

function Staleness({ row, files }: { row: EvidenceRow; files: readonly string[] }) {
  const { t } = useLingui();
  const commits = row.stale?.commits.join(', ') ?? '';
  return (
    <section className={styles.section} aria-label={t`Staleness`}>
      <h3 className={styles.sectionTitle}>
        <Trans>Staleness</Trans>
      </h3>
      {files.length === 0 ? (
        <p className={styles.muted}>
          <Trans>This evidence lists no files, so staleness cannot be judged.</Trans>
        </p>
      ) : row.stale ? (
        <p className={styles.stale}>
          <Trans>Possibly stale: later commits touched its files ({commits}).</Trans>
        </p>
      ) : (
        <p className={styles.muted}>
          <Trans>No later commit touched its files.</Trans>
        </p>
      )}
    </section>
  );
}

function Rerun({ nodeRef }: { nodeRef: string }) {
  const session = useSession();
  const rerun = useMutation(rerunMutation());
  return (
    <div className={styles.actions}>
      <Button
        isDisabled={!session.allowRun || rerun.isPending}
        onPress={() => rerun.mutate({ path: { ref: nodeRef }, body: {} })}
      >
        <Trans>Rerun</Trans>
      </Button>
      {session.allowRun ? null : (
        <p className={styles.muted}>
          <Trans>Running commands is off. Start the server with tektite serve --allow-run to enable it.</Trans>
        </p>
      )}
      {rerun.error ? <ActionError error={rerun.error} /> : null}
    </div>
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
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{item.claim || item.title}</h2>
      <p className={styles.meta}>
        <Trans>
          Exit code {code} · {actor} · {when}
        </Trans>
      </p>
      <p>
        <Link to="/nodes/$ref" params={{ ref: row.ticket.ref }}>
          {ticket}
        </Link>
      </p>
      {item.command ? <code className={styles.code}>{item.command}</code> : null}
      <section className={styles.section} aria-label={t`Commit`}>
        <h3 className={styles.sectionTitle}>
          <Trans>Commit</Trans>
        </h3>
        <CommitInfo commit={item.commit} head={session.commit} />
      </section>
      <section className={styles.section} aria-label={t`Output`}>
        <h3 className={styles.sectionTitle}>
          <Trans>Output</Trans>
        </h3>
        {detail.output.isError ? (
          <ErrorState error={detail.output.error} onRetry={() => void detail.output.refetch()} />
        ) : typeof detail.output.data === 'string' ? (
          <Output text={detail.output.data} />
        ) : (
          <SkeletonBlock lines={4} />
        )}
      </section>
      <Staleness row={row} files={detail.files} />
      <Rerun nodeRef={item.ref} />
    </div>
  );
}
