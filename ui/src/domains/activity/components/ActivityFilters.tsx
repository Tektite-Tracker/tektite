import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import { activityKinds } from '@/domains/activity/utils/selectors';
import { hasActivityFilters, type ActivityFilters as Filters } from '@/domains/activity/utils/parsers';
import styles from './Activity.module.scss';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const all = 'all';
const orUndefined = (value: string) => (value.trim() === '' ? undefined : value.trim());

export function ActivityFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <form className={styles.filters} role="search" aria-label={t`Filters`} onSubmit={(event) => event.preventDefault()}>
      <TextField
        label={t`Actor`}
        value={filters.actor ?? ''}
        onChange={(actor) => onChange({ ...filters, actor: orUndefined(actor) })}
      />
      <TextField
        label={t`Event type`}
        value={filters.type ?? ''}
        onChange={(type) => onChange({ ...filters, type: orUndefined(type) })}
      />
      <TextField
        label={t`Under (spec or plan reference)`}
        value={filters.under ?? ''}
        onChange={(under) => onChange({ ...filters, under: orUndefined(under) })}
      />
      <RadioGroup
        label={t`Node kind`}
        value={filters.kind ?? all}
        onChange={(kind) => onChange({ ...filters, kind: kind === all ? undefined : (kind as Filters['kind']) })}
      >
        <Radio value={all}>
          <Trans>All</Trans>
        </Radio>
        {activityKinds.map((kind) => (
          <Radio key={kind} value={kind}>
            {kind}
          </Radio>
        ))}
      </RadioGroup>
      {hasActivityFilters(filters) ? (
        <div className={styles.wide}>
          <Button onPress={() => onChange({})}>
            <Trans>Clear filters</Trans>
          </Button>
        </div>
      ) : null}
    </form>
  );
}
