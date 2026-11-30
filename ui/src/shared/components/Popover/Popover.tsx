import { Popover as AriaPopover, type PopoverProps } from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './Popover.module.scss';

export function Popover({ className, ...props }: Omit<PopoverProps, 'className'> & { className?: string }) {
  return <AriaPopover {...props} className={cx(styles.popover, className)} />;
}
