import type { ReactNode } from 'react';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { TextField } from '@/shared/components/TextField/TextField';
import { parseTextForm, validateRequired } from '@/shared/utils/form';

type Props = {
  label: string;
  fieldLabel: string;
  submitLabel: string;
  requiredMessage: string;
  pending: boolean;
  error: unknown;
  autoFocus?: boolean;
  intro?: ReactNode;
  onSubmit: (text: string, reset: () => void) => void;
};

export function TextActionForm({
  label,
  fieldLabel,
  submitLabel,
  requiredMessage,
  pending,
  error,
  autoFocus,
  intro,
  onSubmit,
}: Props) {
  const submit = (values: unknown, reset: () => void) => {
    const text = parseTextForm(values);
    if (text !== null) onSubmit(text, reset);
  };

  return (
    <ActionForm label={label} submitLabel={submitLabel} pending={pending} error={error} onSubmit={submit}>
      {intro}
      <TextField name="text" label={fieldLabel} validate={validateRequired(requiredMessage)} autoFocus={autoFocus} />
    </ActionForm>
  );
}
