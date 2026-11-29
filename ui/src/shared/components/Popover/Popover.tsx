import { Popover as AriaPopover, type PopoverProps } from 'react-aria-components';
import styles from './Popover.module.scss';

export function Popover(props: Omit<PopoverProps, 'className'>) {
  return <AriaPopover {...props} className={styles.popover} />;
}
