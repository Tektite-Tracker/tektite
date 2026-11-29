import { Trans } from '@lingui/react/macro';
import type { ReactNode } from 'react';
import { supportedApiVersion } from '@/shared/utils/predicates';
import { UpdatesContext } from '@/shared/changes/updatesContext';
import { useChangeStream } from '@/shared/changes/useChangeStream';
import styles from './ConnectionGate.module.scss';
import { useConnection } from './useConnection';

function Incompatible({ serverVersion }: { serverVersion: string }) {
  const supported = supportedApiVersion;
  return (
    <section className={styles.notice} role="alert">
      <h1 className={styles.heading}><Trans>This server speaks an incompatible API version</Trans></h1>
      <p><Trans>The server reports {serverVersion}, the UI supports {supported}.</Trans></p>
      <p><Trans>Update tektite or the UI.</Trans></p>
    </section>
  );
}

function Live({ children }: { children: ReactNode }) {
  const updates = useChangeStream();
  return <UpdatesContext.Provider value={updates}>{children}</UpdatesContext.Provider>;
}

export function ConnectionGate({ children }: { children: ReactNode }) {
  const connection = useConnection();

  switch (connection.state) {
    case 'connecting':
      return (
        <section className={styles.notice} aria-busy="true">
          <p><Trans>Connecting to the server</Trans></p>
        </section>
      );
    case 'unreachable':
      return (
        <section className={styles.notice} role="alert">
          <h1 className={styles.heading}><Trans>The server is unreachable</Trans></h1>
          <p><Trans>Check that tektite serve is running, then retry.</Trans></p>
          <button type="button" className={styles.retry} onClick={connection.retry}><Trans>Retry</Trans></button>
        </section>
      );
    case 'incompatible':
      return <Incompatible serverVersion={connection.status.api_version} />;
    case 'connected':
      return <Live>{children}</Live>;
  }
}
