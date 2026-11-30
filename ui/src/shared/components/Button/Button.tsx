import { Button as AriaButton, type ButtonProps } from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './Button.module.scss';

export function Button({ className, ...props }: Omit<ButtonProps, 'className'> & { className?: string }) {
  return <AriaButton {...props} className={cx(styles.button, className)} />;
}
