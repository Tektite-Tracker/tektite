import { Trans, useLingui } from '@lingui/react/macro';
import { parseGates } from '@/domains/nodes/utils/parsers';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { parseApiError } from '@/shared/utils/api';
import { Stack } from '@/shared/components/Stack/Stack';
import styles from './ActionError.module.scss';

function Missing({ items }: { items: readonly string[] }) {
  const list = items.join(', ');
  return (
    <span className={styles.missing}>
      <Trans>Missing: {list}</Trans>
    </span>
  );
}

export function ActionError({ error }: { error: unknown }) {
  const { t } = useLingui();
  const unmet = parseGates(parseApiError(error).gates).filter((gate) => !gate.met);

  return (
    <ErrorState error={error}>
      {unmet.length > 0 ? (
        <Stack as="ul" gap={3} aria-label={t`Failing gates`}>
          {unmet.map((gate) => (
            <li key={`${gate.name}:${gate.rule}`} className={styles.gate}>
              <strong>{gate.name}</strong>
              {gate.reason ? <span>{gate.reason}</span> : null}
              {gate.items.length > 0 ? <Missing items={gate.items} /> : null}
            </li>
          ))}
        </Stack>
      ) : null}
    </ErrorState>
  );
}
