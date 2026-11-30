import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { newNodeMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle, DialogTrigger } from '@/shared/components/Dialog/Dialog';
import { useForm } from '@/shared/components/Form/useForm';
import { createGapSchema, parseCreateGap } from '@/domains/gaps/utils/parsers';

function CreateGapForm({ parent, close }: { parent: string; close: () => void }) {
  const { t } = useLingui();
  const create = useMutation(newNodeMutation());
  const form = useForm({
    defaultValues: { parent, title: '' },
    validators: { onSubmit: createGapSchema },
    onSubmit: ({ value }) => {
      const parsed = parseCreateGap(value);
      if (parsed.success)
        create.mutate(
          { body: { kind: 'gap', title: parsed.data.title, parent: parsed.data.parent } },
          { onSuccess: close },
        );
    },
  });

  return (
    <ActionForm
      form={form}
      label={t`New gap`}
      submitLabel={t`Create gap`}
      pending={create.isPending}
      error={create.error}
    >
      <form.AppField name="parent">{(field) => <field.TextField label={t`Under (node reference)`} />}</form.AppField>
      <form.AppField name="title">{(field) => <field.TextField label={t`Title`} autoFocus />}</form.AppField>
    </ActionForm>
  );
}

export function CreateGapDialog({ parent }: { parent: string }) {
  const { t } = useLingui();
  return (
    <DialogTrigger>
      <Button>
        <Trans>New gap</Trans>
      </Button>
      <Dialog aria-label={t`New gap`}>
        {({ close }) => (
          <>
            <DialogTitle>
              <Trans>New gap</Trans>
            </DialogTitle>
            <CreateGapForm parent={parent} close={close} />
          </>
        )}
      </Dialog>
    </DialogTrigger>
  );
}
