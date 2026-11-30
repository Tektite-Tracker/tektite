import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import { hasBoardFilters, type BoardFilters as Filters } from '@/domains/board/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function BoardFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    { key: 'under', label: t`Under (spec or plan reference)` },
    { label: t`Show`, flags: [{ key: 'dropped', label: t`Show dropped` }] },
  ];
  return <FilterBar fields={fields} filters={filters} active={hasBoardFilters(filters)} onChange={onChange} />;
}
