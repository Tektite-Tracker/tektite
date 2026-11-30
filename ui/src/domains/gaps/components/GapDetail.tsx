import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { Button } from '@/shared/components/Button/Button';
import { useSession } from '@/shared/hooks/useSession';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { CloseItemDialog } from '@/domains/gaps/components/CloseItemDialog';
import type { GapRow } from '@/domains/gaps/utils/transforms';
import styles from './Gaps.module.scss';

function CloseGap({ row, disabled }: { row: GapRow; disabled: boolean }) {
  const setStatus = useMutation(setStatusMutation());
  return (
    <div className={styles.actions}>
      <Button
        isDisabled={disabled || setStatus.isPending}
        onPress={() => setStatus.mutate({ path: { ref: row.host.ref }, body: { status: 'done' } })}
      >
        <Trans>Mark done</Trans>
      </Button>
      {setStatus.error ? <ActionError error={setStatus.error} /> : null}
    </div>
  );
}

export function GapDetail({ row }: { row: GapRow }) {
  const { t } = useLingui();
  const session = useSession();
  const reason = t`Only a human session can do this`;
  const host = row.host.title;
  const evidence = row.evidence;

  return (
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{row.text}</h2>
      <p className={styles.muted}>
        {row.kind === 'gap' ? (
          <Trans>A gap, with its own status</Trans>
        ) : (
          <Trans>An open item in the body of {host}</Trans>
        )}
      </p>
      <section className={styles.section} aria-label={t`Blocks`}>
        <h3 className={styles.sectionTitle}>
          <Trans>Blocks</Trans>
        </h3>
        {row.blocks.length === 0 ? (
          <p className={styles.muted}>
            <Trans>Blocks nothing</Trans>
          </p>
        ) : (
          <ul className={styles.list}>
            {row.blocks.map((node) => (
              <li key={node.ref}>
                <Link to="/nodes/$ref" params={{ ref: node.ref }}>
                  {node.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {row.closed ? (
        <p className={styles.muted}>
          {evidence ? <Trans>Closed with evidence {evidence}</Trans> : <Trans>Closed</Trans>}
        </p>
      ) : (
        <div className={styles.actions}>
          {row.kind === 'gap' ? (
            <CloseGap row={row} disabled={!session.isHuman} />
          ) : (
            <CloseItemDialog row={row} disabled={!session.isHuman} />
          )}
          {session.isHuman ? null : <p className={styles.muted}>{reason}</p>}
        </div>
      )}
    </div>
  );
}
