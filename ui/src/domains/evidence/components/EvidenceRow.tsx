import { Trans, useLingui } from '@lingui/react/macro';
import { Icon } from '@/shared/components/Icon/Icon';
import { cx } from '@/shared/utils/dom';
import { formatElapsed } from '@/shared/utils/time';
import { formatExitCode } from '@/domains/nodes/utils/formatters';
import type { EvidenceRow as Row } from '@/domains/evidence/utils/transforms';
import styles from './Evidence.module.scss';

export function EvidenceRow({ row, now }: { row: Row; now: number }) {
  const { t } = useLingui();
  const { item } = row;
  const code = formatExitCode(item.exit_code);
  const age = formatElapsed(item.at, now);
  const resultClass = row.result === 'passing' ? styles.passing : row.result === 'failing' ? styles.failing : undefined;
  const ticket = row.ticket.title;
  const commit = item.commit;

  return (
    <span className={styles.row}>
      <Icon
        name={row.result === 'passing' ? 'check' : 'close'}
        label={row.result === 'passing' ? t`Passing` : row.result === 'failing' ? t`Failing` : t`Unknown result`}
      />
      <span className={styles.title}>{item.claim || item.title}</span>
      {item.command ? <code className={styles.code}>{item.command}</code> : null}
      <span className={cx(styles.meta, resultClass)}>
        <Trans>Exit code {code}</Trans>
      </span>
      {commit ? <span className={styles.meta}>{commit}</span> : null}
      <span className={styles.meta}>{ticket}</span>
      {age ? <span className={styles.meta}>{age}</span> : null}
      {row.stale ? (
        <span className={styles.stale}>
          <Trans>Stale</Trans>
        </span>
      ) : null}
    </span>
  );
}
