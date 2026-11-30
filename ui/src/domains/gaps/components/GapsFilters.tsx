import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasGapsFilters, type GapsFilters as Filters } from '@/domains/gaps/utils/parsers';
import styles from './Gaps.module.scss';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function GapsFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <form className={styles.filters} role="search" aria-label={t`Filters`} onSubmit={(event) => event.preventDefault()}>
      <TextField
        label={t`Under (spec or plan reference)`}
        value={filters.under ?? ''}
        onChange={(under) => onChange({ ...filters, under: under.trim() === '' ? undefined : under.trim() })}
      />
      <Checkbox
        isSelected={filters.closed === true}
        onChange={(closed) => onChange({ ...filters, closed: closed || undefined })}
      >
        <Trans>Show closed gaps</Trans>
      </Checkbox>
      {hasGapsFilters(filters) ? (
        <Button onPress={() => onChange({})}>
          <Trans>Clear filters</Trans>
        </Button>
      ) : null}
    </form>
  );
}
