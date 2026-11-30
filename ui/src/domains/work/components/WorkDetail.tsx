import { Trans, useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { NodeMarkdown } from '@/domains/nodes/components/NodeMarkdown';
import { Button } from '@/shared/components/Button/Button';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Properties } from '@/shared/components/Properties/Properties';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { useWorkActions } from '@/domains/work/hooks/useWorkActions';
import { selectPriorityName, statusOrder } from '@/domains/work/utils/selectors';
import styles from './Work.module.scss';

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
  const actions = useWorkActions();
  const unleased = !doc.claim?.holder;
  return (
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{doc.title}</h2>
      <Properties
        label={t`Properties`}
        items={[
          { label: t`Kind`, value: doc.kind },
          { label: t`Status`, value: doc.status },
          { label: t`Priority`, value: selectPriorityName(doc.fields.priority) || '-' },
          { label: t`Parent`, value: doc.parent || '-' },
        ]}
      />
      <RadioGroup label={t`Set status`} value={doc.status} onChange={(status) => actions.setStatus(nodeRef, status)}>
        {statusOrder.map((status) => (
          <Radio key={status} value={status}>
            {status}
          </Radio>
        ))}
      </RadioGroup>
      {actions.statusError ? <ActionError error={actions.statusError} /> : null}
      {unleased ? (
        <div className={styles.actions}>
          <Button onPress={() => actions.claim(nodeRef)}>
            <Trans>Claim</Trans>
          </Button>
          {actions.claimError ? <ActionError error={actions.claimError} /> : null}
        </div>
      ) : null}
      <NodeMarkdown>{doc.body}</NodeMarkdown>
    </div>
  );
}
