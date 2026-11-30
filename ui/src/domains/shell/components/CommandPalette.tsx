import { Trans, useLingui } from '@lingui/react/macro';
import { Autocomplete, Input, TextField } from 'react-aria-components';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { Icon } from '@/shared/components/Icon/Icon';
import { ListBox, ListBoxItem } from '@/shared/components/ListBox/ListBox';
import { filterByQuery } from '@/domains/shell/utils/filters';
import { useCommands, type Command } from '@/shared/hooks/useCommands';
import styles from './CommandPalette.module.scss';

const extraLimit = 20;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  extra?: readonly Command[];
};

export function CommandPalette({ open, onOpenChange, query, onQueryChange, extra = [] }: Props) {
  const { t } = useLingui();
  const registered = useCommands();
  const matchedExtra = query.trim() ? filterByQuery(extra, query, extraLimit) : [];
  const results = [...filterByQuery(registered, query), ...matchedExtra];

  const run = (id: string | number) => {
    const command = results.find((candidate) => candidate.id === id);
    if (command) {
      onOpenChange(false);
      command.run();
    }
  };

  return (
    <Dialog isOpen={open} onOpenChange={onOpenChange} aria-label={t`Command palette`}>
      <Autocomplete inputValue={query} onInputChange={onQueryChange} filter={() => true}>
        <TextField autoFocus aria-label={t`Search screens and nodes`} className={styles.field}>
          <Input className={styles.input} placeholder={t`Search screens and nodes`} />
        </TextField>
        <ListBox
          aria-label={t`Results`}
          onAction={run}
          renderEmptyState={() => (
            <p className={styles.empty}>
              <Trans>Nothing matches</Trans>
            </p>
          )}
        >
          {results.map((command) => (
            <ListBoxItem key={command.id} id={command.id} textValue={command.label}>
              <span className={styles.row}>
                <Icon name={command.icon} />
                <span className={styles.label}>{command.label}</span>
                {command.hint ? <span className={styles.hint}>{command.hint}</span> : null}
              </span>
            </ListBoxItem>
          ))}
        </ListBox>
      </Autocomplete>
    </Dialog>
  );
}
