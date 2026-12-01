import { useId, type ReactNode } from 'react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type ToggleButtonProps,
} from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './ToggleButtonGroup.module.scss';

type Props = {
  label: string;
  selectionMode: 'single' | 'multiple';
  value: readonly string[];
  onChange: (value: string[]) => void;
  disallowEmptySelection?: boolean;
  isDisabled?: boolean;
  className?: string;
  children: ReactNode;
};

export function ToggleButtonGroup({
  label,
  selectionMode,
  value,
  onChange,
  disallowEmptySelection,
  isDisabled,
  className,
  children,
}: Props) {
  const labelId = useId();
  return (
    <div className={cx(styles.group, className)}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <AriaToggleButtonGroup
        aria-labelledby={labelId}
        className={styles.options}
        selectionMode={selectionMode}
        disallowEmptySelection={disallowEmptySelection}
        isDisabled={isDisabled}
        selectedKeys={value}
        onSelectionChange={(keys) => onChange([...keys].map(String))}
      >
        {children}
      </AriaToggleButtonGroup>
    </div>
  );
}

export function ToggleButton({ className, ...props }: Omit<ToggleButtonProps, 'className'> & { className?: string }) {
  return <AriaToggleButton {...props} className={cx(styles.toggle, className)} />;
}
