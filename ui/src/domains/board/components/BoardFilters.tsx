import { Trans, useLingui } from '@lingui/react/macro';
import { FilterBar } from '@/shared/components/FilterBar/FilterBar';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasBoardFilters, type BoardFilters as Filters } from '@/domains/board/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function BoardFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <FilterBar label={t`Filters`}>
      <TextField
        label={t`Under (spec or plan reference)`}
        value={filters.under ?? ''}
        onChange={(under) => onChange({ ...filters, under: under.trim() === '' ? undefined : under.trim() })}
      />
      <Checkbox
        isSelected={filters.dropped === true}
        onChange={(dropped) => onChange({ ...filters, dropped: dropped || undefined })}
      >
        <Trans>Show dropped</Trans>
      </Checkbox>
      {hasBoardFilters(filters) ? (
        <Button onPress={() => onChange({})}>
          <Trans>Clear filters</Trans>
        </Button>
      ) : null}
    </FilterBar>
  );
}
