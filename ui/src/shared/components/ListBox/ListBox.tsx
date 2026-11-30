import {
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type ListBoxItemProps,
  type ListBoxProps,
} from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './ListBox.module.scss';

export function ListBox<T extends object>({
  className,
  ...props
}: Omit<ListBoxProps<T>, 'className'> & { className?: string }) {
  return <AriaListBox {...props} className={cx(styles.listbox, className)} />;
}

export function ListBoxItem({ className, ...props }: Omit<ListBoxItemProps, 'className'> & { className?: string }) {
  return <AriaListBoxItem {...props} className={cx(styles.item, className)} />;
}
