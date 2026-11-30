import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import { plainOptions } from '@/shared/utils/form';
import { statusOrder } from '@/domains/nodes/utils/selectors';
import { hasFilters, type WorkFilters as Filters } from '@/domains/work/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const priorities = ['critical', 'high', 'medium', 'low'] as const;
const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'] as const;

export function WorkFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    { key: 'status', label: t`Status`, options: plainOptions(statusOrder) },
    { key: 'kind', label: t`Kind`, options: plainOptions(kinds) },
    { key: 'priority', label: t`Priority`, options: plainOptions(priorities), multiple: true },
    {
      label: t`Show`,
      flags: [
        { key: 'blocked', label: t`Blocked` },
        { key: 'archived', label: t`Show archived` },
        { key: 'superseded', label: t`Show superseded` },
      ],
    },
    { key: 'label', label: t`Labels (comma separated)`, list: true },
    { key: 'under', label: t`Under (spec or plan reference)` },
  ];
  return <FilterBar fields={fields} filters={filters} active={hasFilters(filters)} onChange={onChange} />;
}
