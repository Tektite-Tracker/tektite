import { Checkbox as AriaCheckbox, type CheckboxProps } from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './Checkbox.module.scss';

export function Checkbox({ className, ...props }: Omit<CheckboxProps, 'className'> & { className?: string }) {
  return <AriaCheckbox {...props} className={cx(styles.checkbox, className)} />;
}
