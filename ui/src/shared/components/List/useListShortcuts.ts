import { useEffect } from 'react';
import { isInteractiveTarget, isTypingTarget } from '@/shared/utils/predicates';
import { moveSelection } from '@/shared/utils/transforms';

type Options = {
  keys: readonly string[];
  selected: string | null;
  onSelect: (key: string) => void;
  onOpen?: (key: string) => void;
};

export function useListShortcuts({ keys, selected, onSelect, onOpen }: Options) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (event.key === 'j' || event.key === 'k') {
        if (isTypingTarget(target)) return;
        const next = moveSelection(keys, selected, event.key === 'j' ? 1 : -1);
        if (next !== null) onSelect(next);
        return;
      }
      if (event.key === 'Enter' && selected !== null && onOpen && !isInteractiveTarget(target)) {
        onOpen(selected);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keys, selected, onSelect, onOpen]);
}
