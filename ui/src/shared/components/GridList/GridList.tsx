import {
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  type GridListItemProps,
  type GridListProps,
} from 'react-aria-components';
import styles from './GridList.module.scss';

export function GridList<T extends object>(props: Omit<GridListProps<T>, 'className'>) {
  return <AriaGridList {...props} className={styles.list} />;
}

export function GridListItem(props: Omit<GridListItemProps, 'className'>) {
  return <AriaGridListItem {...props} className={styles.item} />;
}
