import {
  Label,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps,
  type RadioProps,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import styles from './RadioGroup.module.scss';

type Props = Omit<RadioGroupProps, 'className' | 'children'> & { label: string; children: ReactNode };

export function RadioGroup({ label, children, ...props }: Props) {
  return (
    <AriaRadioGroup {...props} className={styles.group}>
      <Label className={styles.label}>{label}</Label>
      <div className={styles.options}>{children}</div>
    </AriaRadioGroup>
  );
}

export function Radio(props: Omit<RadioProps, 'className'>) {
  return <AriaRadio {...props} className={styles.radio} />;
}
