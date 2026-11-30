import type { ReactNode } from 'react';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { useAppForm } from '@/shared/hooks/useAppForm';
import { parseTextForm, textFormSchema } from '@/shared/utils/form';

type Props = {
  label: string;
  fieldLabel: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  autoFocus?: boolean;
  intro?: ReactNode;
  onSubmit: (text: string, reset: () => void) => void;
};

export function TextActionForm({ label, fieldLabel, submitLabel, pending, error, autoFocus, intro, onSubmit }: Props) {
  const form = useAppForm({
    defaultValues: { text: '' },
    validators: { onSubmit: textFormSchema },
    onSubmit: ({ value, formApi }) => {
      const text = parseTextForm(value);
      if (text !== null) onSubmit(text, () => formApi.reset());
    },
  });

  return (
    <ActionForm form={form} label={label} submitLabel={submitLabel} pending={pending} error={error}>
      {intro}
      <form.AppField name="text">
        {(field) => <field.TextField label={fieldLabel} autoFocus={autoFocus} />}
      </form.AppField>
    </ActionForm>
  );
}
