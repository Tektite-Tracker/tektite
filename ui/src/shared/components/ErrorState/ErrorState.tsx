import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { parseApiError } from '@/shared/utils/parsers';
import { selectUnmetGates } from '@/shared/utils/selectors';
import styles from './ErrorState.module.scss';

type Props = {
  error: unknown;
  onRetry?: () => void;
};

function Missing({ items }: { items: readonly string[] }) {
  const list = items.join(', ');
  return (
    <span className={styles.missing}>
      <Trans>Missing: {list}</Trans>
    </span>
  );
}

export function ErrorState({ error, onRetry }: Props) {
  const { t } = useLingui();
  const parsed = parseApiError(error);
  const unmet = selectUnmetGates(parsed.gates);

  return (
    <section className={styles.error} role="alert">
      <h2 className={styles.title}>{parsed.message || t`Something went wrong`}</h2>
      {parsed.hint ? <p className={styles.hint}>{parsed.hint}</p> : null}
      {unmet.length > 0 ? (
        <ul className={styles.gates} aria-label={t`Failing gates`}>
          {unmet.map((gate) => (
            <li key={`${gate.name}:${gate.rule}`} className={styles.gate}>
              <strong>{gate.name}</strong>
              {gate.reason ? <span>{gate.reason}</span> : null}
              {gate.items.length > 0 ? <Missing items={gate.items} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {onRetry ? (
        <Button onPress={onRetry}>
          <Trans>Retry</Trans>
        </Button>
      ) : null}
    </section>
  );
}
