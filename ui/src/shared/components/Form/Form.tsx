import { Form as AriaForm, type FormProps } from 'react-aria-components';
import styles from './Form.module.scss';

export function Form(props: Omit<FormProps, 'className'>) {
  return <AriaForm {...props} className={styles.form} />;
}
