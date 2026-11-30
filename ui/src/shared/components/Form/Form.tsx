import { Form as AriaForm, type FormProps } from 'react-aria-components';
import styles from './Form.module.scss';

export function Form({ validationBehavior = 'aria', ...props }: Omit<FormProps, 'className'>) {
  return <AriaForm {...props} validationBehavior={validationBehavior} className={styles.form} />;
}
