import { useLingui } from '@lingui/react/macro';
import { FilterBar, type FilterField } from '@/shared/components/FilterBar/FilterBar';
import { hasEvidenceFilters, type EvidenceFilters as Filters } from '@/domains/evidence/utils/parsers';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function EvidenceFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const fields: FilterField[] = [
    { key: 'ticket', label: t`Ticket reference` },
    { key: 'spec', label: t`Spec reference` },
    {
      key: 'result',
      label: t`Result`,
      options: [
        { value: 'passing', label: t`Passing` },
        { value: 'failing', label: t`Failing` },
      ],
    },
  ];
  return <FilterBar fields={fields} filters={filters} active={hasEvidenceFilters(filters)} onChange={onChange} />;
}
