import { Trans, useLingui } from '@lingui/react/macro';
import { FilterBar } from '@/shared/components/FilterBar/FilterBar';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasGapsFilters, type GapsFilters as Filters } from '@/domains/gaps/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function GapsFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <FilterBar label={t`Filters`}>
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
    </FilterBar>
  );
}
