import { FieldError, Input, Label, TextField as AriaTextField, type TextFieldProps } from 'react-aria-components';
import styles from './TextField.module.scss';

type Props = Omit<TextFieldProps, 'className' | 'children'> & { label: string; placeholder?: string; error?: string };

export function TextField({ label, placeholder, error, ...props }: Props) {
  return (
    <AriaTextField {...props} className={styles.field} isInvalid={props.isInvalid || Boolean(error) || undefined}>
      <Label className={styles.label}>{label}</Label>
      <Input className={styles.input} placeholder={placeholder} />
      <FieldError className={styles.error}>{error}</FieldError>
    </AriaTextField>
  );
}
