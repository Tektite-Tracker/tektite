import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import type { InboxFilters as Filters } from '@/domains/inbox/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function InboxFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    {
      key: 'kind',
      label: t`Kind`,
      options: [
        { value: 'plan', label: t`Plan` },
        { value: 'ticket', label: t`Ticket` },
        { value: 'gap', label: t`Gap` },
      ],
    },
    { key: 'label', label: t`Labels (comma separated)`, list: true },
    { key: 'under', label: t`Under (spec or plan reference)` },
  ];
  return <FilterBar fields={fields} filters={filters} active={false} onChange={onChange} />;
}
