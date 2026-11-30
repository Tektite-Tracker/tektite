import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation, useQuery } from '@tanstack/react-query';
import { claimMutation, setStatusMutation, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { NodeMarkdown } from '@/domains/nodes/components/NodeMarkdown';
import { Button } from '@/shared/components/Button/Button';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Properties } from '@/shared/components/Properties/Properties';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { statusOrder } from '@/domains/nodes/utils/selectors';
import { selectPriorityName } from '@/domains/work/utils/selectors';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

export function WorkDetail({ nodeRef }: { nodeRef: string }) {
  const node = useQuery(showNodeOptions({ path: { ref: nodeRef } }));

  return node.isError ? (
    <ErrorState error={node.error} onRetry={() => void node.refetch()} />
  ) : node.data ? (
    <WorkDetailBody nodeRef={nodeRef} doc={node.data} />
  ) : (
    <SkeletonBlock />
  );
}

function WorkDetailBody({ nodeRef, doc }: { nodeRef: string; doc: ShowDoc }) {
  const { t } = useLingui();
  const setStatus = useMutation(setStatusMutation());
  const claim = useMutation(claimMutation());
  const unleased = !doc.claim?.holder;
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
          { label: t`Priority`, value: selectPriorityName(doc.fields.priority) || '-' },
          { label: t`Parent`, value: doc.parent || '-' },
        ]}
      />
      <RadioGroup
        label={t`Set status`}
        value={doc.status}
        onChange={(status) => setStatus.mutate({ path: { ref: nodeRef }, body: { status } })}
      >
        {statusOrder.map((status) => (
          <Radio key={status} value={status}>
            {status}
          </Radio>
        ))}
      </RadioGroup>
      {setStatus.error ? <ActionError error={setStatus.error} /> : null}
      {unleased ? (
        <Stack start>
          <Button onPress={() => claim.mutate({ path: { ref: nodeRef }, body: {} })}>
            <Trans>Claim</Trans>
          </Button>
          {claim.error ? <ActionError error={claim.error} /> : null}
        </Stack>
      ) : null}
      <NodeMarkdown>{doc.body}</NodeMarkdown>
    </Stack>
  );
}
