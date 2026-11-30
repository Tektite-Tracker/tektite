import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { claimMutation, releaseMutation, setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { LinkForm } from '@/domains/nodes/components/LinkForm';
import { NoteForm } from '@/domains/nodes/components/NoteForm';
import { Button } from '@/shared/components/Button/Button';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { statusOrder } from '@/domains/nodes/utils/selectors';
import styles from './Node.module.scss';

export function NodeActions({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  const path = { ref: doc.ref };
  const setStatus = useMutation(setStatusMutation());
  const claim = useMutation(claimMutation());
  const release = useMutation(releaseMutation());
  const leased = Boolean(doc.claim?.holder);
  const leaseError = claim.error ?? release.error;

  return (
    <section className={styles.section} aria-label={t`Actions`}>
      <h2 className={styles.sectionTitle}>
        <Trans>Actions</Trans>
      </h2>
      <RadioGroup
        label={t`Set status`}
        value={doc.status}
        onChange={(status) => setStatus.mutate({ path, body: { status } })}
      >
        {statusOrder.map((status) => (
          <Radio key={status} value={status}>
            {status}
          </Radio>
        ))}
      </RadioGroup>
      {setStatus.error ? <ActionError error={setStatus.error} /> : null}
      <Button onPress={() => (leased ? release.mutate({ path, body: {} }) : claim.mutate({ path, body: {} }))}>
        {leased ? t`Release` : t`Claim`}
      </Button>
      {leaseError ? <ActionError error={leaseError} /> : null}
      <NoteForm nodeRef={doc.ref} />
      <LinkForm nodeRef={doc.ref} />
    </section>
  );
}
