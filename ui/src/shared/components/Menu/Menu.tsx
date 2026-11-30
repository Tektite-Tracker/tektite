import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger,
  type MenuItemProps,
  type MenuProps,
} from 'react-aria-components';
import { Popover } from '@/shared/components/Popover/Popover';
import styles from './Menu.module.scss';

export { MenuTrigger };

export function Menu<T extends object>(props: Omit<MenuProps<T>, 'className'>) {
  return (
    <Popover>
      <AriaMenu {...props} className={styles.menu} />
    </Popover>
  );
}

export function MenuItem(props: Omit<MenuItemProps, 'className'>) {
  return <AriaMenuItem {...props} className={styles.item} />;
}
