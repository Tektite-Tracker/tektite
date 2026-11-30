import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox, CheckboxGroup } from '@/shared/components/Checkbox/Checkbox';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasFilters, type WorkFilters as Filters } from '@/domains/work/utils/parsers';
import { statusOrder } from '@/domains/nodes/utils/selectors';
import styles from './Work.module.scss';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

const all = 'all';
const priorities = ['critical', 'high', 'medium', 'low'] as const;
const kinds = ['spec', 'plan', 'ticket', 'gap', 'evidence', 'decision'] as const;

export function WorkFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  const toggles = [
    filters.blocked && 'blocked',
    filters.archived && 'archived',
    filters.superseded && 'superseded',
  ].filter(Boolean) as string[];

  return (
    <form className={styles.filters} role="search" aria-label={t`Filters`} onSubmit={(event) => event.preventDefault()}>
      <RadioGroup
        label={t`Status`}
        value={filters.status ?? all}
        onChange={(status) =>
          onChange({ ...filters, status: status === all ? undefined : (status as Filters['status']) })
        }
      >
        <Radio value={all}>
          <Trans>All</Trans>
        </Radio>
        {statusOrder.map((status) => (
          <Radio key={status} value={status}>
            {status}
          </Radio>
        ))}
      </RadioGroup>
      <RadioGroup
        label={t`Kind`}
        value={filters.kind ?? all}
        onChange={(kind) => onChange({ ...filters, kind: kind === all ? undefined : (kind as Filters['kind']) })}
      >
        <Radio value={all}>
          <Trans>All</Trans>
        </Radio>
        {kinds.map((kind) => (
          <Radio key={kind} value={kind}>
            {kind}
          </Radio>
        ))}
      </RadioGroup>
      <CheckboxGroup
        label={t`Priority`}
        value={filters.priority ?? []}
        onChange={(priority) => onChange({ ...filters, priority: priority as Filters['priority'] })}
      >
        {priorities.map((priority) => (
          <Checkbox key={priority} value={priority}>
            {priority}
          </Checkbox>
        ))}
      </CheckboxGroup>
      <CheckboxGroup
        label={t`Show`}
        value={toggles}
        onChange={(next) =>
          onChange({
            ...filters,
            blocked: next.includes('blocked') || undefined,
            archived: next.includes('archived') || undefined,
            superseded: next.includes('superseded') || undefined,
          })
        }
      >
        <Checkbox value="blocked">
          <Trans>Blocked</Trans>
        </Checkbox>
        <Checkbox value="archived">
          <Trans>Show archived</Trans>
        </Checkbox>
        <Checkbox value="superseded">
          <Trans>Show superseded</Trans>
        </Checkbox>
      </CheckboxGroup>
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
      {hasFilters(filters) ? (
        <div className={styles.wide}>
          <Button onPress={() => onChange({})}>
            <Trans>Clear filters</Trans>
          </Button>
        </div>
      ) : null}
    </form>
  );
}
