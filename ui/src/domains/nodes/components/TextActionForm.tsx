import type { ReactNode } from 'react';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { useForm } from '@/shared/components/Form/useForm';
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
  const form = useForm({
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
