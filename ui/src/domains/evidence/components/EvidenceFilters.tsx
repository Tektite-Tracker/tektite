import { Trans, useLingui } from '@lingui/react/macro';
import { FilterBar, FilterBarWide } from '@/shared/components/FilterBar/FilterBar';
import { Button } from '@/shared/components/Button/Button';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasEvidenceFilters, type EvidenceFilters as Filters } from '@/domains/evidence/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const all = 'all';

const orUndefined = (value: string) => (value.trim() === '' ? undefined : value.trim());

export function EvidenceFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <FilterBar label={t`Filters`}>
      <TextField
        label={t`Ticket reference`}
        value={filters.ticket ?? ''}
        onChange={(ticket) => onChange({ ...filters, ticket: orUndefined(ticket) })}
      />
      <TextField
        label={t`Spec reference`}
        value={filters.spec ?? ''}
        onChange={(spec) => onChange({ ...filters, spec: orUndefined(spec) })}
      />
      <RadioGroup
        label={t`Result`}
        value={filters.result ?? all}
        onChange={(result) =>
          onChange({ ...filters, result: result === all ? undefined : (result as Filters['result']) })
        }
      >
        <Radio value={all}>
          <Trans>All</Trans>
        </Radio>
        <Radio value="passing">
          <Trans>Passing</Trans>
        </Radio>
        <Radio value="failing">
          <Trans>Failing</Trans>
        </Radio>
      </RadioGroup>
      {hasEvidenceFilters(filters) ? (
        <FilterBarWide>
          <Button onPress={() => onChange({})}>
            <Trans>Clear filters</Trans>
          </Button>
        </FilterBarWide>
      ) : null}
    </FilterBar>
  );
}
