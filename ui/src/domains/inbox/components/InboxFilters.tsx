import { useLingui } from '@lingui/react/macro';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import type { InboxFilters as Filters } from '@/domains/inbox/utils/parsers';
import styles from './Inbox.module.scss';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const all = 'all';

export function InboxFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <form className={styles.filters} role="search" aria-label={t`Filters`} onSubmit={(event) => event.preventDefault()}>
      <RadioGroup label={t`Kind`} value={filters.kind ?? all} onChange={(kind) => onChange({ ...filters, kind: kind === all ? undefined : (kind as Filters['kind']) })}>
        <Radio value={all}>{t`All`}</Radio>
        <Radio value="plan">{t`Plan`}</Radio>
        <Radio value="ticket">{t`Ticket`}</Radio>
        <Radio value="gap">{t`Gap`}</Radio>
      </RadioGroup>
      <TextField label={t`Labels (comma separated)`} value={filters.label?.join(',') ?? ''} onChange={(label) => onChange({ ...filters, label: label.split(',').map((item) => item.trim()).filter(Boolean) })} />
      <TextField label={t`Under (spec or plan reference)`} value={filters.under ?? ''} onChange={(under) => onChange({ ...filters, under: under.trim() === '' ? undefined : under })} />
    </form>
  );
}
