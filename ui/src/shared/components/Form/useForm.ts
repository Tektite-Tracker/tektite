import { createFormHook } from '@tanstack/react-form';
import { RadioGroup } from '@/shared/components/Field/RadioGroup';
import { TextField } from '@/shared/components/Field/TextField';
import { fieldContext, formContext } from '@/shared/components/Form/context';

export const { useAppForm: useForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, RadioGroup },
  formComponents: {},
});
