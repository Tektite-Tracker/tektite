import type { ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './MasterDetail.module.scss';

type Props = {
  master: ReactNode;
  detail?: ReactNode;
  detailLabel: string;
};

export function MasterDetail({ master, detail, detailLabel }: Props) {
  return (
    <div className={cx(styles.layout, Boolean(detail) && styles.withDetail)}>
      <div className={styles.master}>{master}</div>
      {detail ? (
        <section className={styles.detail} aria-label={detailLabel}>
          {detail}
        </section>
      ) : null}
    </div>
  );
}
