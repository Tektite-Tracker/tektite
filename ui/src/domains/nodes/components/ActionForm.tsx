import type { FormEvent, ReactNode } from 'react';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import styles from './Node.module.scss';

type Props = {
  label: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: () => void;
  children: ReactNode;
};

export function ActionForm({ label, submitLabel, pending, error, onSubmit, children }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className={styles.form} aria-label={label} onSubmit={submit}>
      {children}
      {error ? <ActionError error={error} /> : null}
      <Button type="submit" isDisabled={pending}>
        {submitLabel}
      </Button>
    </form>
  );
}
