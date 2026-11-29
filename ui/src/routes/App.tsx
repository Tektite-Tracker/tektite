import { Trans } from '@lingui/react/macro';
import styles from './App.module.scss';

export function App() {
  return (
    <main className={styles.app}>
      <h1 className={styles.title}>
        <Trans>tektite</Trans>
      </h1>
    </main>
  );
}
