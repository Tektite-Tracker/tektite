import type { ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Badge.module.scss';

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cx(styles.badge, className)}>{children}</span>;
}
