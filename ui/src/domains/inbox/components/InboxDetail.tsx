import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import {
  approveMutation,
  explainPolicyOptions,
  setStatusMutation,
  showNodeOptions,
} from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle } from '@/shared/components/Dialog/Dialog';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Properties } from '@/shared/components/Properties/Properties';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { TextField } from '@/shared/components/TextField/TextField';
import { useSession } from '@/shared/hooks/useSession';
import { parseOverrideForm } from '@/domains/inbox/utils/parsers';
import { fieldErrors } from '@/shared/utils/form';
import type { Need } from '@/domains/inbox/utils/transforms';
import styles from './Inbox.module.scss';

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
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const latest = (doc.evidence ?? []).at(-1);
  const gates = policy.data?.gates ?? [];
  const form = parseOverrideForm({ reason });
  const errors = fieldErrors(form);
  const revision = doc.revision;
  const notHuman = t`Only a human session can do this`;

  const submitOverride = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (form.success) {
      override.mutate(
        { path: { ref: nodeRef }, body: { status: 'done', override: form.data.reason } },
        {
          onSuccess: () => {
            setOverrideOpen(false);
            setReason('');
            setSubmitted(false);
          },
        },
      );
    }
  };

  return (
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{doc.title}</h2>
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
        <h3 className={styles.sectionTitle}>
          <Trans>Gates</Trans>
        </h3>
        {gates.length === 0 ? (
          <p className={styles.muted}>
            <Trans>No gates apply</Trans>
          </p>
        ) : (
          <ul className={styles.gateList}>
            {gates.map((gate) => (
              <li key={`${gate.name}:${gate.rule}`} data-met={gate.met}>
                <strong>{gate.name}</strong> {gate.met ? t`met` : gate.reason}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-label={t`Latest evidence`}>
        <h3 className={styles.sectionTitle}>
          <Trans>Latest evidence</Trans>
        </h3>
        {latest ? (
          <p>{latest.claim || latest.title}</p>
        ) : (
          <p className={styles.muted}>
            <Trans>No evidence yet</Trans>
          </p>
        )}
      </section>
      {need === 'approval' && doc.kind === 'plan' ? (
        <div className={styles.actions}>
          <Button
            isDisabled={!session.isHuman || approve.isPending}
            onPress={() => approve.mutate({ path: { ref: nodeRef }, body: revision > 0 ? { revision } : {} })}
          >
            {revision > 0 ? <Trans>Approve revision {revision}</Trans> : <Trans>Approve</Trans>}
          </Button>
          {!session.isHuman ? <p className={styles.muted}>{notHuman}</p> : null}
          {approve.error ? <ActionError error={approve.error} /> : null}
        </div>
      ) : null}
      {need === 'override' ? (
        <div className={styles.actions}>
          <Button isDisabled={!session.isHuman} onPress={() => setOverrideOpen(true)}>
            <Trans>Override the gate</Trans>
          </Button>
          {!session.isHuman ? <p className={styles.muted}>{notHuman}</p> : null}
        </div>
      ) : null}
      <Dialog isOpen={overrideOpen} onOpenChange={setOverrideOpen} aria-label={t`Override the gate`}>
        <DialogTitle>
          <Trans>Override the gate</Trans>
        </DialogTitle>
        <form className={styles.overrideForm} onSubmit={submitOverride}>
          <TextField
            label={t`Reason`}
            value={reason}
            onChange={setReason}
            error={submitted && errors.reason ? t`A reason is required` : undefined}
            autoFocus
          />
          {override.error ? <ActionError error={override.error} /> : null}
          <Button type="submit" isDisabled={override.isPending}>
            <Trans>Override and mark done</Trans>
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
