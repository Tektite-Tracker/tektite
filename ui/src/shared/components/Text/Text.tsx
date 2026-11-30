import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Text.module.scss';

type Props = Omit<HTMLAttributes<HTMLElement>, 'className'> & {
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'strong' | 'code' | 'small' | 'time';
  tone?: 'default' | 'muted' | 'success' | 'warning' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  weight?: 'regular' | 'medium';
  mono?: boolean;
  grow?: boolean;
  dateTime?: string;
  className?: string;
  children?: ReactNode;
};

const tones = {
  default: undefined,
  muted: styles.muted,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
} as const;
const sizes = { xs: styles.xs, sm: styles.sm, md: undefined, lg: styles.lg, xl: styles.xl } as const;

export function Text({
  as: Tag = 'span',
  tone = 'default',
  size = 'md',
  weight = 'regular',
  mono,
  grow,
  className,
  ...props
}: Props) {
  return (
    <Tag
      {...props}
      className={cx(
        styles.text,
        tones[tone],
        sizes[size],
        weight === 'medium' && styles.medium,
        mono && styles.mono,
        grow && styles.grow,
        className,
      )}
    />
  );
}
