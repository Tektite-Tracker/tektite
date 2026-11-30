import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { claimMutation, releaseMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle, DialogTrigger } from '@/shared/components/Dialog/Dialog';
import { PromptDialog } from '@/domains/nodes/components/PromptDialog';
import { Properties } from '@/shared/components/Properties/Properties';
import { useSession } from '@/shared/hooks/useSession';
import { formatUntil } from '@/shared/utils/time';
import { isLeaseLive } from '@/domains/my-work/utils/predicates';
import type { WorkRow } from '@/domains/my-work/utils/transforms';
import styles from './MyWork.module.scss';

export function MyWorkDetail({ row, now }: { row: WorkRow; now: number }) {
  const { t } = useLingui();
  const session = useSession();
  const claim = useMutation(claimMutation());
  const release = useMutation(releaseMutation());

  const live = isLeaseLive({ holder: row.holder, expires_at: row.expiresAt }, now);
  const heldByOther = live && row.holder !== session.actor;
  const holder = row.holder;
  const title = row.title;
  const until = formatUntil(row.expiresAt);
  const canClaim = row.holder === '' || !live;
  const claimButton = (
    <Button isDisabled={claim.isPending} onPress={() => claim.mutate({ path: { ref: row.ref }, body: {} })}>
      <Trans>Claim</Trans>
    </Button>
  );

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
        {canClaim && row.group !== 'mine' ? claimButton : null}
        {heldByOther && row.group !== 'mine' ? (
          <DialogTrigger>
            <Button>
              <Trans>Claim</Trans>
            </Button>
            <Dialog role="alertdialog" aria-label={t`Held by someone else`}>
              <DialogTitle>
                <Trans>Held by someone else</Trans>
              </DialogTitle>
              <p role="alert">
                <Trans>
                  Held by {holder} until {until}
                </Trans>
              </p>
            </Dialog>
          </DialogTrigger>
        ) : null}
        {claim.error ? <ActionError error={claim.error} /> : null}
        {heldByOther ? (
          <>
            <PromptDialog
              trigger={
                <Button isDisabled={!session.isHuman}>
                  <Trans>Force release</Trans>
                </Button>
              }
              title={t`Force release`}
              intro={
                <p>
                  <Trans>
                    Release {title} from {holder}?
                  </Trans>
                </p>
              }
              fieldLabel={t`Reason`}
              submitLabel={t`Release the lease`}
              requiredMessage={t`A reason is required`}
              pending={release.isPending}
              error={release.error}
              onSubmit={(reason, close) =>
                release.mutate({ path: { ref: row.ref }, body: { force: true, reason } }, { onSuccess: close })
              }
            />
            {!session.isHuman ? (
              <p className={styles.muted}>
                <Trans>Only a human session can force-release a lease</Trans>
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
