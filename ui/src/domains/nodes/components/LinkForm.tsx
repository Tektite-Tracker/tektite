import { useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { linkMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import { parseLinkForm } from '@/domains/nodes/utils/parsers';
import { linkTypes } from '@/domains/nodes/utils/selectors';
import { validateRequired } from '@/shared/utils/form';

export function LinkForm({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const link = useMutation(linkMutation());

  const submit = (values: unknown, reset: () => void) => {
    const form = parseLinkForm(values);
    if (form.success) link.mutate({ path: { ref: nodeRef }, body: form.data }, { onSuccess: reset });
  };

  return (
    <ActionForm
      label={t`Add a link`}
      submitLabel={t`Add link`}
      pending={link.isPending}
      error={link.error}
      onSubmit={submit}
    >
      <RadioGroup name="rel" label={t`Link type`} defaultValue={linkTypes[0]}>
        {linkTypes.map((type) => (
          <Radio key={type} value={type}>
            {type}
          </Radio>
        ))}
      </RadioGroup>
      <TextField name="target" label={t`Target`} validate={validateRequired(t`A target is required`)} />
    </ActionForm>
  );
}
