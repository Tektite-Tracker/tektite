import { TextField as BaseTextField } from '@/shared/components/TextField/TextField';
import { useFieldContext } from '@/shared/components/Form/context';
import { selectFieldMessage } from '@/shared/utils/form';

export function TextField({ label, autoFocus }: { label: string; autoFocus?: boolean }) {
  const field = useFieldContext<string>();

  return (
    <BaseTextField
      name={field.name}
      label={label}
      value={field.state.value}
      onChange={field.handleChange}
      onBlur={field.handleBlur}
      error={selectFieldMessage(field.state.meta.errors)}
      autoFocus={autoFocus}
    />
  );
}
