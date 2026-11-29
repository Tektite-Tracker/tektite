import { Button as AriaButton, type ButtonProps } from 'react-aria-components';
import styles from './Button.module.scss';

export function Button(props: Omit<ButtonProps, 'className'>) {
  return <AriaButton {...props} className={styles.button} />;
}
