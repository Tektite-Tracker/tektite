import { Form as AriaForm, type FormProps } from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './Form.module.scss';

export function Form({
  validationBehavior = 'aria',
  className,
  ...props
}: Omit<FormProps, 'className'> & { className?: string }) {
  return <AriaForm {...props} validationBehavior={validationBehavior} className={cx(styles.form, className)} />;
}
