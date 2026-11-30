import { useMemo, type ReactNode } from 'react';
import { Heading } from 'react-aria-components';
import { Button } from '@/shared/components/Button/Button';
import { ListBox, ListBoxItem } from '@/shared/components/ListBox/ListBox';
import { useListShortcuts } from '@/shared/hooks/useListShortcuts';
import styles from './List.module.scss';

export type ListGroup<T extends { key: string }> = {
  id: string;
  label: string;
  items: readonly T[];
};

type Props<T extends { key: string }> = {
  label: string;
  groups: readonly ListGroup<T>[];
  renderRow: (item: T) => ReactNode;
  textValue: (item: T) => string;
  selected: string | null;
  onSelect: (key: string | null) => void;
  onOpen?: (key: string) => void;
  shortcuts?: Readonly<Record<string, (selected: string | null) => void>>;
  collapsed: ReadonlySet<string>;
  onToggleGroup: (id: string) => void;
};

export function List<T extends { key: string }>({
  label,
  groups,
  renderRow,
  textValue,
  selected,
  onSelect,
  onOpen,
  shortcuts,
  collapsed,
  onToggleGroup,
}: Props<T>) {
  const visibleKeys = useMemo(
    () => groups.filter((group) => !collapsed.has(group.id)).flatMap((group) => group.items.map((item) => item.key)),
    [groups, collapsed],
  );
  useListShortcuts({ keys: visibleKeys, selected, onSelect, onOpen, actions: shortcuts });

  return (
    <div className={styles.list} role="group" aria-label={label}>
      {groups.map((group) => {
        const open = !collapsed.has(group.id);
        return (
          <section key={group.id} className={styles.group}>
            <Heading level={2} className={styles.heading}>
              <Button aria-expanded={open} onPress={() => onToggleGroup(group.id)}>
                <span>{group.label}</span>
                <span className={styles.count}>{group.items.length}</span>
              </Button>
            </Heading>
            {open ? (
              <ListBox
                aria-label={group.label}
                selectionMode="single"
                selectionBehavior="replace"
                disallowEmptySelection={false}
                selectedKeys={selected !== null && group.items.some((item) => item.key === selected) ? [selected] : []}
                onSelectionChange={(keys) => {
                  const [first] = keys === 'all' ? [] : [...keys];
                  if (first !== undefined) onSelect(String(first));
                }}
                onAction={(key) => onOpen?.(String(key))}
              >
                {group.items.map((item) => (
                  <ListBoxItem key={item.key} id={item.key} textValue={textValue(item)}>
                    {renderRow(item)}
                  </ListBoxItem>
                ))}
              </ListBox>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
