import type { ReactNode } from 'react';
import { Text } from '@/shared/components/Text/Text';
import { ToggleButton, ToggleButtonGroup } from '@/shared/components/ToggleButtonGroup/ToggleButtonGroup';
import styles from './RadioGroup.module.scss';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isDisabled?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function RadioGroup({ label, value, onChange, isDisabled, error, className, children }: Props) {
  return (
    <div className={styles.group}>
      <ToggleButtonGroup
        label={label}
        selectionMode="single"
        disallowEmptySelection
        isDisabled={isDisabled}
        value={[value]}
        onChange={([next]) => {
          if (next !== undefined) onChange(next);
        }}
        className={className}
      >
        {children}
      </ToggleButtonGroup>
      {error ? (
        <Text as="p" tone="danger" size="sm">
          {error}
        </Text>
      ) : null}
    </div>
  );
}

export function Radio({ value, children }: { value: string; children: ReactNode }) {
  return <ToggleButton id={value}>{children}</ToggleButton>;
}
