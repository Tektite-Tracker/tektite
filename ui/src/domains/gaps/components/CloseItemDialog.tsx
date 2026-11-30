import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { closeItemMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle, DialogTrigger } from '@/shared/components/Dialog/Dialog';
import { useForm } from '@/shared/components/Form/useForm';
import { closeItemSchema, parseCloseItem } from '@/domains/gaps/utils/parsers';
import type { GapRow } from '@/domains/gaps/utils/transforms';

function CloseItemForm({ row, close }: { row: GapRow; close: () => void }) {
  const { t } = useLingui();
  const closeItem = useMutation(closeItemMutation());
  const labels = Object.fromEntries(row.passing.map((evidence) => [evidence.ref, evidence.title]));
  const form = useForm({
    defaultValues: { evidence: '' },
    validators: { onSubmit: closeItemSchema },
    onSubmit: ({ value }) => {
      const evidence = parseCloseItem(value);
      if (evidence !== null)
        closeItem.mutate({ path: { ref: row.host.ref }, body: { block: row.block, evidence } }, { onSuccess: close });
    },
  });

  return (
    <ActionForm
      form={form}
      label={t`Close open item`}
      submitLabel={t`Close open item`}
      pending={closeItem.isPending}
      error={closeItem.error}
    >
      <form.AppField name="evidence">
        {(field) => (
          <field.RadioGroup
            label={t`Passing evidence`}
            options={row.passing.map((evidence) => evidence.ref)}
            labels={labels}
          />
        )}
      </form.AppField>
    </ActionForm>
  );
}

export function CloseItemDialog({ row, disabled }: { row: GapRow; disabled: boolean }) {
  const { t } = useLingui();
  return (
    <DialogTrigger>
      <Button isDisabled={disabled}>
        <Trans>Close open item</Trans>
      </Button>
      <Dialog aria-label={t`Close open item`}>
        {({ close }) => (
          <>
            <DialogTitle>
              <Trans>Close open item</Trans>
            </DialogTitle>
            <CloseItemForm row={row} close={close} />
          </>
        )}
      </Dialog>
    </DialogTrigger>
  );
}
