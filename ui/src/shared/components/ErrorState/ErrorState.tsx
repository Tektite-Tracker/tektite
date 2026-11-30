import { Trans, useLingui } from '@lingui/react/macro';
import type { ReactNode } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { parseApiError } from '@/shared/utils/parsers';
import styles from './ErrorState.module.scss';

type Props = {
  error: unknown;
  onRetry?: () => void;
  children?: ReactNode;
};

export function ErrorState({ error, onRetry, children }: Props) {
  const { t } = useLingui();
  const parsed = parseApiError(error);

  return (
    <section className={styles.error} role="alert">
      <h2 className={styles.title}>{parsed.message || t`Something went wrong`}</h2>
      {parsed.hint ? <p className={styles.hint}>{parsed.hint}</p> : null}
      {children}
      {onRetry ? (
        <Button onPress={onRetry}>
          <Trans>Retry</Trans>
        </Button>
      ) : null}
    </section>
  );
}
