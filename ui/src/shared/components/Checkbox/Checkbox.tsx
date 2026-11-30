import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  Label,
  type CheckboxGroupProps,
  type CheckboxProps,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import { cx } from '@/shared/utils/dom';
import styles from './Checkbox.module.scss';

export function Checkbox({ className, ...props }: Omit<CheckboxProps, 'className'> & { className?: string }) {
  return <AriaCheckbox {...props} className={cx(styles.checkbox, className)} />;
}

type GroupProps = Omit<CheckboxGroupProps, 'className' | 'children'> & {
  label: string;
  className?: string;
  children: ReactNode;
};

export function CheckboxGroup({ label, className, children, ...props }: GroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={cx(styles.group, className)}>
      <Label className={styles.label}>{label}</Label>
      <div className={styles.options}>{children}</div>
    </AriaCheckboxGroup>
  );
}
