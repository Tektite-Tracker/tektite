import { Trans } from '@lingui/react/macro';
import type { ReactNode } from 'react';
import { supportedApiVersion } from '@/domains/shell/utils/predicates';
import { UpdatesContext } from '@/domains/shell/hooks/useUpdates';
import { useChangeStream } from '@/domains/shell/hooks/useChangeStream';
import { useConnection } from '@/domains/shell/hooks/useConnection';
import styles from './ConnectionGate.module.scss';

function Incompatible({ serverVersion }: { serverVersion: string }) {
  const supported = supportedApiVersion;
  return (
    <section className={styles.notice} role="alert">
      <h1 className={styles.heading}>
        <Trans>This server speaks an incompatible API version</Trans>
      </h1>
      <p>
        <Trans>
          The server reports {serverVersion}, the UI supports {supported}.
        </Trans>
      </p>
      <p>
        <Trans>Update tektite or the UI.</Trans>
      </p>
    </section>
  );
}

function Live({ children }: { children: ReactNode }) {
  const updates = useChangeStream();
  return <UpdatesContext.Provider value={updates}>{children}</UpdatesContext.Provider>;
}

function Connecting() {
  return (
    <section className={styles.notice} aria-busy="true">
      <p>
        <Trans>Connecting to the server</Trans>
      </p>
    </section>
  );
}

function Unreachable({ onRetry }: { onRetry: () => void }) {
  return (
    <section className={styles.notice} role="alert">
      <h1 className={styles.heading}>
        <Trans>The server is unreachable</Trans>
      </h1>
      <p>
        <Trans>Check that tektite serve is running, then retry.</Trans>
      </p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        <Trans>Retry</Trans>
      </button>
    </section>
  );
}

export function ConnectionGate({ children }: { children: ReactNode }) {
  const connection = useConnection();

  return connection.unreachable ? (
    <Unreachable onRetry={connection.retry} />
  ) : connection.incompatible ? (
    <Incompatible serverVersion={connection.status?.api_version ?? ''} />
  ) : connection.connected ? (
    <Live>{children}</Live>
  ) : (
    <Connecting />
  );
}
