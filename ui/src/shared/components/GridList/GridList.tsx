import {
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  type GridListItemProps,
  type GridListProps,
} from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './GridList.module.scss';

export function GridList<T extends object>({
  className,
  ...props
}: Omit<GridListProps<T>, 'className'> & { className?: string }) {
  return <AriaGridList {...props} className={cx(styles.list, className)} />;
}

export function GridListItem({ className, ...props }: Omit<GridListItemProps, 'className'> & { className?: string }) {
  return <AriaGridListItem {...props} className={cx(styles.item, className)} />;
}
