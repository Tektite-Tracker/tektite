import { useEffect } from 'react';
import { isPaletteHotkey } from '@/domains/shell/utils/predicates';

export function useCommandHotkey(onToggle: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isPaletteHotkey(event)) {
        event.preventDefault();
        onToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggle]);
}
