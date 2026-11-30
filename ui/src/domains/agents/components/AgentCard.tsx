import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { cx } from '@/shared/utils/dom';
import { formatElapsed } from '@/shared/utils/time';
import { AgentLeases } from '@/domains/agents/components/AgentLeases';
import type { ActorRow } from '@/domains/agents/utils/transforms';
import styles from './Agents.module.scss';

export function AgentCard({ row, now }: { row: ActorRow; now: number }) {
  const { t } = useLingui();
  const idle = row.leases.length === 0;
  const last = formatElapsed(row.lastAt, now);

  return (
    <li className={styles.agent} aria-label={row.actor}>
      <div className={styles.head}>
        <h2 className={styles.name}>{row.actor}</h2>
        <span className={styles.badge}>{row.human ? t`Human` : t`Automated`}</span>
        {idle ? (
          <span className={styles.meta}>
            {last ? <Trans>Idle, last active {last} ago</Trans> : <Trans>Idle</Trans>}
          </span>
        ) : null}
      </div>
      {idle ? null : (
        <section className={styles.section} aria-label={t`Leases`}>
          <h3 className={styles.sectionTitle}>
            <Trans>Leases</Trans>
          </h3>
          <ul className={styles.items}>
            {row.leases.map((lease) => (
              <AgentLeases key={lease.ref} actor={row.actor} lease={lease} now={now} />
            ))}
          </ul>
        </section>
      )}
      {row.released.map((entry) => {
        const by = entry.by;
        const title = entry.title;
        return (
          <p key={entry.ref} className={styles.meta}>
            <Trans>
              Lease on {title} released by a human ({by})
            </Trans>
          </p>
        );
      })}
      {row.notes.length > 0 ? (
        <section className={styles.section} aria-label={t`Recent notes`}>
          <h3 className={styles.sectionTitle}>
            <Trans>Recent notes</Trans>
          </h3>
          <ul className={styles.items}>
            {row.notes.map((note) => (
              <li key={note.id}>
                {note.body} <span className={styles.meta}>{note.title}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {row.evidence.length > 0 ? (
        <section className={styles.section} aria-label={t`Recent evidence`}>
          <h3 className={styles.sectionTitle}>
            <Trans>Recent evidence</Trans>
          </h3>
          <ul className={styles.items}>
            {row.evidence.map((entry) => {
              const code = entry.exitCode;
              return (
                <li key={entry.ref} className={styles.item}>
                  <Link
                    to="/evidence"
                    search={{}}
                    className={cx(code === 0 && styles.passing, code !== null && code !== 0 && styles.failing)}
                  >
                    {entry.claim}
                  </Link>
                  <span className={styles.meta}>
                    {code === null ? t`No result` : code === 0 ? t`Passing` : t`Failing`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </li>
  );
}
