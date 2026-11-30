import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { claimMutation, releaseMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle } from '@/shared/components/Dialog/Dialog';
import { Properties } from '@/shared/components/Properties/Properties';
import { TextField } from '@/shared/components/TextField/TextField';
import { useSession } from '@/shared/hooks/useSession';
import { parseReleaseForm } from '@/domains/my-work/utils/parsers';
import { fieldErrors } from '@/shared/utils/form';
import { formatUntil } from '@/shared/utils/time';
import { isLeaseLive } from '@/domains/my-work/utils/predicates';
import type { WorkRow } from '@/domains/my-work/utils/transforms';
import styles from './MyWork.module.scss';

export function MyWorkDetail({ row, now }: { row: WorkRow; now: number }) {
  const { t } = useLingui();
  const session = useSession();
  const claim = useMutation(claimMutation());
  const release = useMutation(releaseMutation());
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const live = isLeaseLive({ holder: row.holder, expires_at: row.expiresAt }, now);
  const heldByOther = live && row.holder !== session.actor;
  const form = parseReleaseForm({ reason });
  const errors = fieldErrors(form);
  const holder = row.holder;
  const title = row.title;
  const until = formatUntil(row.expiresAt);
  const canClaim = row.holder === '' || !live;

  const pressClaim = () => {
    if (heldByOther) {
      setBlocked(true);
    } else {
      claim.mutate({ path: { ref: row.ref }, body: {} });
    }
  };

  const submitRelease = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (form.success) {
      release.mutate(
        { path: { ref: row.ref }, body: { force: true, reason: form.data.reason } },
        {
          onSuccess: () => {
            setReleaseOpen(false);
            setReason('');
            setSubmitted(false);
          },
        },
      );
    }
  };

  return (
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{row.title}</h2>
      <Properties
        label={t`Properties`}
        items={[
          { label: t`Kind`, value: row.kind },
          { label: t`Status`, value: row.status },
          { label: t`Lease holder`, value: row.holder || t`Nobody` },
        ]}
      />
      <div className={styles.actions}>
        {(canClaim || heldByOther) && row.group !== 'mine' ? (
          <Button isDisabled={claim.isPending} onPress={pressClaim}>
            <Trans>Claim</Trans>
          </Button>
        ) : null}
        {blocked ? (
          <p role="alert" className={styles.muted}>
            <Trans>
              Held by {holder} until {until}
            </Trans>
          </p>
        ) : null}
        {claim.error ? <ActionError error={claim.error} /> : null}
        {heldByOther ? (
          <>
            <Button isDisabled={!session.isHuman} onPress={() => setReleaseOpen(true)}>
              <Trans>Force release</Trans>
            </Button>
            {!session.isHuman ? (
              <p className={styles.muted}>
                <Trans>Only a human session can force-release a lease</Trans>
              </p>
            ) : null}
          </>
        ) : null}
      </div>
      <Dialog isOpen={releaseOpen} onOpenChange={setReleaseOpen} aria-label={t`Force release`}>
        <DialogTitle>
          <Trans>Force release</Trans>
        </DialogTitle>
        <form className={styles.form} onSubmit={submitRelease}>
          <p>
            <Trans>
              Release {title} from {holder}?
            </Trans>
          </p>
          <TextField
            label={t`Reason`}
            value={reason}
            onChange={setReason}
            error={submitted && errors.reason ? t`A reason is required` : undefined}
            autoFocus
          />
          {release.error ? <ActionError error={release.error} /> : null}
          <Button type="submit" isDisabled={release.isPending}>
            <Trans>Release the lease</Trans>
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
