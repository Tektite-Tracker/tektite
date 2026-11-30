import {
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type ListBoxItemProps,
  type ListBoxProps,
} from 'react-aria-components';
import styles from './ListBox.module.scss';

export function ListBox<T extends object>(props: Omit<ListBoxProps<T>, 'className'>) {
  return <AriaListBox {...props} className={styles.listbox} />;
}

export function ListBoxItem(props: Omit<ListBoxItemProps, 'className'>) {
  return <AriaListBoxItem {...props} className={styles.item} />;
}
