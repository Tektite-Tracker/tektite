import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { TextField } from '@/shared/components/TextField/TextField';
import { hasBoardFilters, type BoardFilters as Filters } from '@/domains/board/utils/parsers';
import styles from './Board.module.scss';

type Props = { filters: Filters; onChange: (filters: Filters) => void };

export function BoardFilters({ filters, onChange }: Props) {
  const { t } = useLingui();
  return (
    <form className={styles.filters} role="search" aria-label={t`Filters`} onSubmit={(event) => event.preventDefault()}>
      <TextField
        label={t`Under (spec or plan reference)`}
        value={filters.under ?? ''}
        onChange={(under) => onChange({ ...filters, under: under.trim() === '' ? undefined : under.trim() })}
      />
      <Checkbox
        isSelected={filters.dropped === true}
        onChange={(dropped) => onChange({ ...filters, dropped: dropped || undefined })}
      >
        <Trans>Show dropped</Trans>
      </Checkbox>
      {hasBoardFilters(filters) ? (
        <Button onPress={() => onChange({})}>
          <Trans>Clear filters</Trans>
        </Button>
      ) : null}
    </form>
  );
}
