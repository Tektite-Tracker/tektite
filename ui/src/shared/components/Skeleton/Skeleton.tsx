import { useLingui } from '@lingui/react/macro';
import styles from './Skeleton.module.scss';

export function SkeletonRows({ count = 6 }: { count?: number }) {
  const { t } = useLingui();
  return (
    <div className={styles.rows} aria-busy="true" aria-label={t`Loading`} role="status">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={styles.row} />
      ))}
    </div>
  );
}

export function SkeletonBlock({ lines = 4 }: { lines?: number }) {
  const { t } = useLingui();
  return (
    <div className={styles.block} aria-busy="true" aria-label={t`Loading`} role="status">
      <span className={styles.title} />
      {Array.from({ length: lines }, (_, index) => (
        <span key={index} className={styles.line} />
      ))}
    </div>
  );
}
