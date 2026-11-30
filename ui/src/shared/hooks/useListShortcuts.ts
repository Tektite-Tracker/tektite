import { useEffect } from 'react';
import { isInteractiveTarget, isTypingTarget } from '@/shared/utils/predicates';
import { moveSelection } from '@/shared/utils/transforms';

type Options = {
  keys: readonly string[];
  selected: string | null;
  onSelect: (key: string) => void;
  onOpen?: (key: string) => void;
  actions?: Readonly<Record<string, (selected: string | null) => void>>;
};

export function useListShortcuts({ keys, selected, onSelect, onOpen, actions }: Options) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const modified = event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented;
      const typing = isTypingTarget(target);
      const action = actions?.[event.key];
      if (!modified && (event.key === 'j' || event.key === 'k')) {
        const next = typing ? null : moveSelection(keys, selected, event.key === 'j' ? 1 : -1);
        if (next !== null) onSelect(next);
      } else if (!modified && action && !typing) {
        event.preventDefault();
        action(selected);
      } else if (!modified && event.key === 'Enter' && selected !== null && onOpen && !isInteractiveTarget(target)) {
        onOpen(selected);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keys, selected, onSelect, onOpen, actions]);
}
