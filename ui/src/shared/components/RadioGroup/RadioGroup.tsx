import {
  Label,
  Text,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps,
  type RadioProps,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './RadioGroup.module.scss';

type Props = Omit<RadioGroupProps, 'className' | 'children'> & {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function RadioGroup({ label, error, className, children, ...props }: Props) {
  return (
    <AriaRadioGroup
      {...props}
      isInvalid={props.isInvalid || Boolean(error) || undefined}
      className={cx(styles.group, className)}
    >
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

export function Radio({ className, ...props }: Omit<RadioProps, 'className'> & { className?: string }) {
  return <AriaRadio {...props} className={cx(styles.radio, className)} />;
}
