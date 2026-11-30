import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { newNodeMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import styles from './Work.module.scss';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; parent?: string };

export function CreateTicketDialog({ open, onOpenChange, parent }: Props) {
  const { t } = useLingui();
  const create = useMutation(newNodeMutation());

  return (
    <PromptDialog
      isOpen={open}
      onOpenChange={onOpenChange}
      title={t`New ticket`}
      intro={
        parent ? (
          <p className={styles.muted}>
            <Trans>Created under {parent}</Trans>
          </p>
        ) : null
      }
      fieldLabel={t`Title`}
      submitLabel={t`Create ticket`}
      requiredMessage={t`A title is required`}
      pending={create.isPending}
      error={create.error}
      onSubmit={(title, close) =>
        create.mutate({ body: { kind: 'ticket', title, ...(parent ? { parent } : {}) } }, { onSuccess: close })
      }
    />
  );
}
