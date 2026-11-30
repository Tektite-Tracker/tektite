import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Stack.module.scss';

type Props = Omit<HTMLAttributes<HTMLElement>, 'className'> & {
  as?: 'div' | 'section' | 'ul' | 'ol' | 'li' | 'form' | 'nav';
  gap?: 1 | 2 | 3 | 4 | 5;
  start?: boolean;
  className?: string;
  children?: ReactNode;
};

const gaps = { 1: styles.gap1, 2: styles.gap2, 3: styles.gap3, 4: styles.gap4, 5: styles.gap5 } as const;

export function Stack({ as: Tag = 'div', gap = 2, start, className, ...props }: Props) {
  return <Tag {...props} className={cx(styles.stack, gaps[gap], start && styles.start, className)} />;
}
