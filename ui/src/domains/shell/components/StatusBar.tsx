import { Trans, useLingui } from '@lingui/react/macro';
import { useUpdates } from '@/domains/shell/hooks/useUpdates';
import { useConnection } from '@/domains/shell/hooks/useConnection';
import { useSession } from '@/shared/hooks/useSession';
import styles from './StatusBar.module.scss';

export function StatusBar() {
  const { t } = useLingui();
  const connection = useConnection();
  const updates = useUpdates();
  const { actor, apiVersion } = useSession();
  const connected = connection.connected;

  return (
    <div className={styles.bar}>
      <span className={styles.item} data-state={connected ? 'ok' : 'warn'}>
        {connected ? t`Connected` : t`Not connected`}
      </span>
      <span className={styles.item} data-state={updates === 'live' ? 'ok' : 'warn'} role="status">
        {updates === 'live' ? t`Live updates` : t`Updates paused`}
      </span>
      <span className={styles.item}>
        <Trans>Acting as {actor}</Trans>
      </span>
      <span className={styles.item}>
        <Trans>API {apiVersion}</Trans>
      </span>
    </div>
  );
}
