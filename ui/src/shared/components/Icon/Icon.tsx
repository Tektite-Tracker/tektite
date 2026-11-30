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
      className={styles.icon}
      data-size={size}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  );
}
