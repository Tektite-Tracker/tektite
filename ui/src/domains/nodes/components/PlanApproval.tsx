import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  approveMutation,
  listNodesOptions,
  listRevisionsOptions,
} from '@/shared/api/generated/@tanstack/react-query.gen';
import type { RevisionsDoc, ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { ApprovalState } from '@/domains/nodes/components/ApprovalState';
import { RevisionCompare, RevisionDiff, RevisionList } from '@/domains/nodes/components/RevisionCompare';
import { selectApprovalState, selectDefaultComparison, selectEffectiveRevision } from '@/domains/nodes/utils/selectors';
import { Button } from '@/shared/components/Button/Button';
import { useSession } from '@/shared/hooks/useSession';
import { Text } from '@/shared/components/Text/Text';
import { Card } from '@/shared/components/Card/Card';
import { Stack } from '@/shared/components/Stack/Stack';
import styles from './PlanApproval.module.scss';

type Props = { doc: ShowDoc; revisions: RevisionsDoc };

function Approve({ doc, viewed }: { doc: ShowDoc; viewed: number }) {
  const { t } = useLingui();
  const session = useSession();
  const approve = useMutation(approveMutation());
  const reason = t`Only a human session can approve`;
  return (
    <Stack gap={3}>
      <Button
        isDisabled={!session.isHuman || approve.isPending}
        onPress={() => approve.mutate({ path: { ref: doc.ref }, body: viewed > 0 ? { revision: viewed } : {} })}
      >
        {viewed > 0 ? <Trans>Approve revision {viewed}</Trans> : <Trans>Approve</Trans>}
      </Button>
      {session.isHuman ? null : (
        <Text as="p" tone="muted">
          {reason}
        </Text>
      )}
      {approve.error ? <ActionError error={approve.error} /> : null}
    </Stack>
  );
}

function PlanApprovalBody({ doc, revisions }: Props) {
  const { t } = useLingui();
  const [viewed, setViewed] = useState(selectEffectiveRevision(doc.revision));
  const tickets = useQuery(listNodesOptions({ query: { under: doc.ref, kind: 'ticket', status: 'open' } }));
  const details = revisions.revisions ?? [];
  const numbers = details.map((revision) => revision.number);
  const current = selectEffectiveRevision(doc.revision);
  const state = selectApprovalState(doc.approvals, doc.revision);
  const initial = selectDefaultComparison(numbers, doc.approvals, current);
  const changed = viewed !== current;

  return (
    <Card as="section" gap={3} aria-label={t`Plan approval`}>
      <Text as="h2">
        <Trans>Plan approval</Trans>
      </Text>
      <ApprovalState state={state} held={tickets.data ?? []} />
      {changed ? (
        <div className={styles.changed} role="alert">
          <p>
            <Trans>
              The plan is now at revision {current}; you are looking at revision {viewed}.
            </Trans>
          </p>
          <RevisionDiff nodeRef={doc.ref} from={viewed} to={current} />
          <Button onPress={() => setViewed(current)}>
            <Trans>Review revision {current}</Trans>
          </Button>
        </div>
      ) : null}
      {state.approved ? null : <Approve doc={doc} viewed={viewed} />}
      <RevisionList revisions={details} />
      <RevisionCompare key={current} nodeRef={doc.ref} revisions={details} initial={initial} />
    </Card>
  );
}

export function PlanApproval({ doc }: { doc: ShowDoc }) {
  const revisions = useQuery(listRevisionsOptions({ path: { ref: doc.ref } }));
  return revisions.data ? <PlanApprovalBody doc={doc} revisions={revisions.data} /> : null;
}
