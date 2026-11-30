import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Row.module.scss';

type Props = Omit<HTMLAttributes<HTMLElement>, 'className'> & {
  as?: 'div' | 'span' | 'li' | 'ul' | 'section' | 'p';
  gap?: 1 | 2 | 3 | 4;
  align?: 'center' | 'baseline' | 'start';
  className?: string;
  children?: ReactNode;
};

const gaps = { 1: styles.gap1, 2: styles.gap2, 3: styles.gap3, 4: styles.gap4 } as const;
const aligns = { center: styles.center, baseline: styles.baseline, start: styles.start } as const;

export function Row({ as: Tag = 'div', gap = 3, align = 'center', className, ...props }: Props) {
  return <Tag {...props} className={cx(styles.row, gaps[gap], aligns[align], className)} />;
}
