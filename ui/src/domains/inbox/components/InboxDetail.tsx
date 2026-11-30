import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  approveMutation,
  explainPolicyOptions,
  setStatusMutation,
  showNodeOptions,
} from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Properties } from '@/shared/components/Properties/Properties';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { useSession } from '@/shared/hooks/useSession';
import type { Need } from '@/domains/inbox/utils/transforms';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

type Props = { nodeRef: string; need: Need };

export function InboxDetail({ nodeRef, need }: Props) {
  const node = useQuery(showNodeOptions({ path: { ref: nodeRef } }));

  return node.isError ? (
    <ErrorState error={node.error} onRetry={() => void node.refetch()} />
  ) : node.data ? (
    <InboxDetailBody nodeRef={nodeRef} need={need} doc={node.data} />
  ) : (
    <SkeletonBlock />
  );
}

function InboxDetailBody({ nodeRef, need, doc }: Props & { doc: ShowDoc }) {
  const { t } = useLingui();
  const policy = useQuery(explainPolicyOptions({ path: { ref: nodeRef } }));
  const session = useSession();
  const approve = useMutation(approveMutation());
  const override = useMutation(setStatusMutation());

  const latest = (doc.evidence ?? []).at(-1);
  const gates = policy.data?.gates ?? [];
  const revision = doc.revision;
  const notHuman = t`Only a human session can do this`;

  return (
    <Stack gap={4}>
      <Text as="h2" size="lg">
        {doc.title}
      </Text>
      <Properties
        label={t`Properties`}
        items={[
          { label: t`Kind`, value: doc.kind },
          { label: t`Status`, value: doc.status },
          { label: t`Revision`, value: doc.revision },
          { label: t`Parent`, value: doc.parent || '-' },
        ]}
      />
      <section aria-label={t`Gates`}>
        <Text as="h3">
          <Trans>Gates</Trans>
        </Text>
        {gates.length === 0 ? (
          <Text as="p" tone="muted">
            <Trans>No gates apply</Trans>
          </Text>
        ) : (
          <Stack as="ul" gap={1}>
            {gates.map((gate) => (
              <li key={`${gate.name}:${gate.rule}`}>
                <Text tone={gate.met ? 'default' : 'danger'}>
                  <strong>{gate.name}</strong> {gate.met ? t`met` : gate.reason}
                </Text>
              </li>
            ))}
          </Stack>
        )}
      </section>
      <section aria-label={t`Latest evidence`}>
        <Text as="h3">
          <Trans>Latest evidence</Trans>
        </Text>
        {latest ? (
          <p>{latest.claim || latest.title}</p>
        ) : (
          <Text as="p" tone="muted">
            <Trans>No evidence yet</Trans>
          </Text>
        )}
      </section>
      {need === 'approval' && doc.kind === 'plan' ? (
        <Stack start>
          <Button
            isDisabled={!session.isHuman || approve.isPending}
            onPress={() => approve.mutate({ path: { ref: nodeRef }, body: revision > 0 ? { revision } : {} })}
          >
            {revision > 0 ? <Trans>Approve revision {revision}</Trans> : <Trans>Approve</Trans>}
          </Button>
          {!session.isHuman ? (
            <Text as="p" tone="muted">
              {notHuman}
            </Text>
          ) : null}
          {approve.error ? <ActionError error={approve.error} /> : null}
        </Stack>
      ) : null}
      {need === 'override' ? (
        <Stack start>
          <PromptDialog
            trigger={
              <Button isDisabled={!session.isHuman}>
                <Trans>Override the gate</Trans>
              </Button>
            }
            title={t`Override the gate`}
            fieldLabel={t`Reason`}
            submitLabel={t`Override and mark done`}
            pending={override.isPending}
            error={override.error}
            onSubmit={(reason, close) =>
              override.mutate(
                { path: { ref: nodeRef }, body: { status: 'done', override: reason } },
                { onSuccess: close },
              )
            }
          />
          {!session.isHuman ? (
            <Text as="p" tone="muted">
              {notHuman}
            </Text>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}
