import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  Label,
  type CheckboxGroupProps,
  type CheckboxProps,
} from 'react-aria-components';
import type { ReactNode } from 'react';
import styles from './Checkbox.module.scss';

export function Checkbox(props: Omit<CheckboxProps, 'className'>) {
  return <AriaCheckbox {...props} className={styles.checkbox} />;
}

type GroupProps = Omit<CheckboxGroupProps, 'className' | 'children'> & { label: string; children: ReactNode };

export function CheckboxGroup({ label, children, ...props }: GroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={styles.group}>
      <Label className={styles.label}>{label}</Label>
      <div className={styles.options}>{children}</div>
    </AriaCheckboxGroup>
  );
}
