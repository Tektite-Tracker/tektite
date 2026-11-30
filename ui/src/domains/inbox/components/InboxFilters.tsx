import { Trans, useLingui } from '@lingui/react/macro';
import { FilterBar } from '@/shared/components/FilterBar/FilterBar';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import type { InboxFilters as Filters } from '@/domains/inbox/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const all = 'all';

export function InboxFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <FilterBar label={t`Filters`}>
      <RadioGroup
        label={t`Kind`}
        value={filters.kind ?? all}
        onChange={(kind) => onChange({ ...filters, kind: kind === all ? undefined : (kind as Filters['kind']) })}
      >
        <Radio value={all}>
          <Trans>All</Trans>
        </Radio>
        <Radio value="plan">
          <Trans>Plan</Trans>
        </Radio>
        <Radio value="ticket">
          <Trans>Ticket</Trans>
        </Radio>
        <Radio value="gap">
          <Trans>Gap</Trans>
        </Radio>
      </RadioGroup>
      <TextField
        label={t`Labels (comma separated)`}
        value={filters.label?.join(',') ?? ''}
        onChange={(label) =>
          onChange({
            ...filters,
            label: label
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean),
          })
        }
      />
      <TextField
        label={t`Under (spec or plan reference)`}
        value={filters.under ?? ''}
        onChange={(under) => onChange({ ...filters, under: under.trim() === '' ? undefined : under })}
      />
    </FilterBar>
  );
}
