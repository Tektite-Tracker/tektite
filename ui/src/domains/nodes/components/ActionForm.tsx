import type { FormEvent, ReactNode } from 'react';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Form } from '@/shared/components/Form/Form';

type Props = {
  label: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (values: unknown, reset: () => void) => void;
  children: ReactNode;
};

export function ActionForm({ label, submitLabel, pending, error, onSubmit, children }: Props) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    onSubmit(Object.fromEntries(new FormData(form)), () => form.reset());
  };

  return (
    <Form aria-label={label} onSubmit={submit}>
      {children}
      {error ? <ActionError error={error} /> : null}
      <Button type="submit" isDisabled={pending}>
        {submitLabel}
      </Button>
    </Form>
  );
}
