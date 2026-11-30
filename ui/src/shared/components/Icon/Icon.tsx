import { cx } from '@/shared/utils/dom';
import { icons, type IconName } from './icons';
import styles from './Icon.module.scss';

type Props = {
  name: IconName;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
};

export function Icon({ name, label, size = 'md' }: Props) {
  const Svg = icons[name];
  return (
    <Svg
      className={cx(styles.icon, size === 'sm' && styles.sm, size === 'lg' && styles.lg)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  );
}
