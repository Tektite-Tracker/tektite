import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { newNodeMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { Text } from '@/shared/components/Text/Text';

type Props = { kind: 'plan' | 'ticket'; open: boolean; onOpenChange: (open: boolean) => void; parent?: string };

export function CreateNodeDialog({ kind, open, onOpenChange, parent }: Props) {
  const { t } = useLingui();
  const create = useMutation(newNodeMutation());
  const isPlan = kind === 'plan';

  return (
    <PromptDialog
      isOpen={open}
      onOpenChange={onOpenChange}
      title={isPlan ? t`New plan` : t`New ticket`}
      intro={
        parent ? (
          <Text as="p" tone="muted">
            <Trans>Created under {parent}</Trans>
          </Text>
        ) : null
      }
      fieldLabel={t`Title`}
      submitLabel={isPlan ? t`Create plan` : t`Create ticket`}
      pending={create.isPending}
      error={create.error}
      onSubmit={(title, close) =>
        create.mutate({ body: { kind, title, ...(parent ? { parent } : {}) } }, { onSuccess: close })
      }
    />
  );
}
