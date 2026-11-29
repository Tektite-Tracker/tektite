import type { ReactNode } from 'react';
import styles from './MasterDetail.module.scss';

type Props = {
  master: ReactNode;
  detail?: ReactNode;
  detailLabel: string;
};

export function MasterDetail({ master, detail, detailLabel }: Props) {
  return (
    <div className={styles.layout} data-has-detail={detail ? true : undefined}>
      <div className={styles.master}>{master}</div>
      {detail ? (
        <section className={styles.detail} aria-label={detailLabel}>
          {detail}
        </section>
      ) : null}
    </div>
  );
}
