import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger,
  type MenuItemProps,
  type MenuProps,
} from 'react-aria-components';
import { Popover } from '@/shared/components/Popover/Popover';
import { cx } from '@/shared/utils/dom';
import styles from './Menu.module.scss';

export { MenuTrigger };

export function Menu<T extends object>({
  className,
  ...props
}: Omit<MenuProps<T>, 'className'> & { className?: string }) {
  return (
    <Popover>
      <AriaMenu {...props} className={cx(styles.menu, className)} />
    </Popover>
  );
}

export function MenuItem({ className, ...props }: Omit<MenuItemProps, 'className'> & { className?: string }) {
  return <AriaMenuItem {...props} className={cx(styles.item, className)} />;
}
