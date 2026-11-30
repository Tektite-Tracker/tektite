import {
  Label,
  Text,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps,
  type RadioProps,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import styles from './RadioGroup.module.scss';

type Props = Omit<RadioGroupProps, 'className' | 'children'> & { label: string; error?: string; children: ReactNode };

export function RadioGroup({ label, error, children, ...props }: Props) {
  return (
    <AriaRadioGroup {...props} isInvalid={props.isInvalid || Boolean(error) || undefined} className={styles.group}>
      <Label className={styles.label}>{label}</Label>
      <div className={styles.options}>{children}</div>
      {error ? (
        <Text slot="errorMessage" className={styles.error}>
          {error}
        </Text>
      ) : null}
    </AriaRadioGroup>
  );
}

export function Radio(props: Omit<RadioProps, 'className'>) {
  return <AriaRadio {...props} className={styles.radio} />;
}
