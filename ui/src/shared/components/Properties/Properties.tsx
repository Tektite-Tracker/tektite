import type { ReactNode } from 'react';
import styles from './Properties.module.scss';

export type Property = { label: string; value: ReactNode };

export function Properties({ label, items }: { label: string; items: readonly Property[] }) {
  return (
    <dl className={styles.properties} aria-label={label}>
      {items.map((item) => (
        <div key={item.label} className={styles.row}>
          <dt className={styles.term}>{item.label}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
