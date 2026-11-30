import type { FormEvent, ReactNode } from 'react';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Form } from '@/shared/components/Form/Form';

type Props = {
  form: { handleSubmit: () => unknown };
  label: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  children: ReactNode;
};

export function ActionForm({ form, label, submitLabel, pending, error, children }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void form.handleSubmit();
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
