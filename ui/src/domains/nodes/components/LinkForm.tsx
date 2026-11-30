import { useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { linkMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { useForm } from '@/shared/components/Form/useForm';
import { linkFormSchema, parseLinkForm } from '@/domains/nodes/utils/parsers';
import { linkTypes } from '@/domains/nodes/utils/selectors';

export function LinkForm({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const link = useMutation(linkMutation());
  const form = useForm({
    defaultValues: { rel: linkTypes[0] as string, target: '' },
    validators: { onSubmit: linkFormSchema },
    onSubmit: ({ value, formApi }) => {
      const parsed = parseLinkForm(value);
      if (parsed.success)
        link.mutate({ path: { ref: nodeRef }, body: parsed.data }, { onSuccess: () => formApi.reset() });
    },
  });

  return (
    <ActionForm form={form} label={t`Add a link`} submitLabel={t`Add link`} pending={link.isPending} error={link.error}>
      <form.AppField name="rel">
        {(field) => <field.RadioGroup label={t`Link type`} options={linkTypes} />}
      </form.AppField>
      <form.AppField name="target">{(field) => <field.TextField label={t`Target`} />}</form.AppField>
    </ActionForm>
  );
}
