import { createFormHook } from '@tanstack/react-form';
import { FormRadioGroup } from '@/shared/components/Form/fields/FormRadioGroup';
import { FormTextField } from '@/shared/components/Form/fields/FormTextField';
import { fieldContext, formContext } from '@/shared/components/Form/context';

export const { useAppForm: useForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField: FormTextField, RadioGroup: FormRadioGroup },
  formComponents: {},
});
