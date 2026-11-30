import type { ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './FilterBar.module.scss';

type Props = { label: string; className?: string; children: ReactNode };

export function FilterBar({ label, className, children }: Props) {
  return (
    <form
      className={cx(styles.filters, className)}
      role="search"
      aria-label={label}
      onSubmit={(event) => event.preventDefault()}
    >
      {children}
    </form>
  );
}

export function FilterBarWide({ children }: { children: ReactNode }) {
  return <div className={styles.wide}>{children}</div>;
}
