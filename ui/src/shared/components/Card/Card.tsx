import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Card.module.scss';

type Props = Omit<HTMLAttributes<HTMLElement>, 'className'> & {
  as?: 'div' | 'section' | 'li' | 'article';
  gap?: 1 | 2 | 3 | 4;
  className?: string;
  children?: ReactNode;
};

const gaps = { 1: styles.gap1, 2: styles.gap2, 3: styles.gap3, 4: styles.gap4 } as const;

export function Card({ as: Tag = 'div', gap = 2, className, ...props }: Props) {
  return <Tag {...props} className={cx(styles.card, gaps[gap], className)} />;
}
