import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { TextField } from '@/shared/components/TextField/TextField';
import { ToggleButton, ToggleButtonGroup } from '@/shared/components/ToggleButtonGroup/ToggleButtonGroup';
import { blankToUndefined, joinList, nonEmpty, splitList } from '@/shared/utils/form';
import { cx } from '@/shared/utils/dom';
import styles from './FilterBar.module.scss';

export type FilterOption = { value: string; label: string };
export type FilterFlag = { key: string; label: string };

export type FilterField = {
  key?: string;
  label: string;
  options?: readonly FilterOption[];
  multiple?: boolean;
  list?: boolean;
  flags?: readonly FilterFlag[];
};

type Values = Record<string, unknown>;

type Props<F extends Values> = {
  fields: readonly FilterField[];
  filters: F;
  active: boolean;
  onChange: (filters: F) => void;
  className?: string;
};

const all = 'all';

const asText = (value: unknown): string => (typeof value === 'string' ? value : '');
const asList = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

function FieldControl<F extends Values>({
  field,
  filters,
  onChange,
}: {
  field: FilterField;
  filters: F;
  onChange: (filters: F) => void;
}) {
  const key = field.key ?? '';
  const set = (value: unknown) => onChange({ ...filters, [key]: value });

  return field.flags ? (
    <ToggleButtonGroup
      label={field.label}
      selectionMode="multiple"
      value={field.flags.filter((flag) => filters[flag.key] === true).map((flag) => flag.key)}
      onChange={(next) => {
        const flags = field.flags ?? [];
        onChange({
          ...filters,
          ...Object.fromEntries(flags.map((flag) => [flag.key, next.includes(flag.key) || undefined])),
        });
      }}
    >
      {field.flags.map((flag) => (
        <ToggleButton key={flag.key} id={flag.key}>
          {flag.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  ) : field.options && field.multiple ? (
    <ToggleButtonGroup
      label={field.label}
      selectionMode="multiple"
      value={asList(filters[key])}
      onChange={(next) => set(nonEmpty(next))}
    >
      {field.options.map((option) => (
        <ToggleButton key={option.value} id={option.value}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  ) : field.options ? (
    <ToggleButtonGroup
      label={field.label}
      selectionMode="single"
      disallowEmptySelection
      value={[asText(filters[key]) || all]}
      onChange={([next]) => set(next === all ? undefined : next)}
    >
      <ToggleButton id={all}>
        <Trans>All</Trans>
      </ToggleButton>
      {field.options.map((option) => (
        <ToggleButton key={option.value} id={option.value}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  ) : field.list ? (
    <TextField label={field.label} value={joinList(filters[key])} onChange={(next) => set(splitList(next))} />
  ) : (
    <TextField label={field.label} value={asText(filters[key])} onChange={(next) => set(blankToUndefined(next))} />
  );
}

export function FilterBar<F extends Values>({ fields, filters, active, onChange, className }: Props<F>) {
  const { t } = useLingui();
  const toggles = fields.filter((field) => field.flags || field.options);
  const inputs = fields.filter((field) => !field.flags && !field.options);
  return (
    <form
      className={cx(styles.filters, className)}
      role="search"
      aria-label={t`Filters`}
      onSubmit={(event) => event.preventDefault()}
    >
      {toggles.length > 0 ? (
        <div className={styles.toggles}>
          {toggles.map((field) => (
            <FieldControl key={field.key ?? field.label} field={field} filters={filters} onChange={onChange} />
          ))}
        </div>
      ) : null}
      {inputs.length > 0 ? (
        <div className={styles.inputs}>
          {inputs.map((field) => (
            <FieldControl key={field.key ?? field.label} field={field} filters={filters} onChange={onChange} />
          ))}
        </div>
      ) : null}
      {active ? (
        <div>
          <Button onPress={() => onChange({} as F)}>
            <Trans>Clear filters</Trans>
          </Button>
        </div>
      ) : null}
    </form>
  );
}
