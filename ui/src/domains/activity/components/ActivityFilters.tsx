import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import { plainOptions } from '@/shared/utils/form';
import { activityKinds } from '@/domains/activity/utils/selectors';
import { hasActivityFilters, type ActivityFilters as Filters } from '@/domains/activity/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function ActivityFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    { key: 'actor', label: t`Actor` },
    { key: 'type', label: t`Event type` },
    { key: 'under', label: t`Under (spec or plan reference)` },
    { key: 'kind', label: t`Node kind`, options: plainOptions(activityKinds) },
  ];
  return <FilterBar fields={fields} filters={filters} active={hasActivityFilters(filters)} onChange={onChange} />;
}
