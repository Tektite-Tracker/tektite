import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import { hasGapsFilters, type GapsFilters as Filters } from '@/domains/gaps/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function GapsFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    { key: 'under', label: t`Under (spec or plan reference)` },
    { label: t`Show`, flags: [{ key: 'closed', label: t`Show closed gaps` }] },
  ];
  return <FilterBar fields={fields} filters={filters} active={hasGapsFilters(filters)} onChange={onChange} />;
}
