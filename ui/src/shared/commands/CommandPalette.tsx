import { useLingui } from '@lingui/react/macro';
import { Autocomplete, DialogTrigger, Input, TextField } from 'react-aria-components';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { Icon } from '@/shared/components/Icon/Icon';
import { ListBox, ListBoxItem } from '@/shared/components/ListBox/ListBox';
import { filterByQuery } from '@/shared/utils/filters';
import { useCommands } from './useCommands';
import type { Command } from './types';
import styles from './CommandPalette.module.scss';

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
  const results = [...filterByQuery(registered, query), ...extra];

  const run = (id: string | number) => {
    const command = results.find((candidate) => candidate.id === id);
    if (!command) return;
    onOpenChange(false);
    command.run();
  };

  return (
    <DialogTrigger isOpen={open} onOpenChange={onOpenChange}>
      <Dialog aria-label={t`Command palette`}>
        <Autocomplete inputValue={query} onInputChange={onQueryChange} filter={() => true}>
          <TextField autoFocus aria-label={t`Search screens and nodes`} className={styles.field}>
            <Input className={styles.input} placeholder={t`Search screens and nodes`} />
          </TextField>
          <ListBox aria-label={t`Results`} onAction={run} renderEmptyState={() => <p className={styles.empty}>{t`Nothing matches`}</p>}>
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
    </DialogTrigger>
  );
}
