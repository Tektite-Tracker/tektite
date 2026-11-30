import { Trans, useLingui } from '@lingui/react/macro';
import type { Counts } from '@/domains/health/utils/transforms';
import styles from './Health.module.scss';

export function HealthCounts({ counts }: { counts: Counts }) {
  const { t } = useLingui();
  return (
    <ul className={styles.counts} aria-label={t`Counts`}>
      <li className={styles.count}>
        <span className={`${styles.number} ${styles.error}`}>{counts.error}</span>
        <Trans>Errors</Trans>
      </li>
      <li className={styles.count}>
        <span className={`${styles.number} ${styles.warning}`}>{counts.warning}</span>
        <Trans>Warnings</Trans>
      </li>
      <li className={styles.count}>
        <span className={`${styles.number} ${styles.note}`}>{counts.note}</span>
        <Trans>Notes</Trans>
      </li>
    </ul>
  );
}
