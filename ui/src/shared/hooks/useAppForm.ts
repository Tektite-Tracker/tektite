import { createFormHook } from '@tanstack/react-form';
import { FormRadioGroup } from '@/shared/components/FormRadioGroup/FormRadioGroup';
import { FormTextField } from '@/shared/components/FormTextField/FormTextField';
import { fieldContext, formContext } from '@/shared/hooks/useFormContexts';

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField: FormTextField, RadioGroup: FormRadioGroup },
  formComponents: {},
});
