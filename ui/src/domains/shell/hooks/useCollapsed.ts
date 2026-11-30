import { useState } from 'react';
import { parseCollapsed } from '@/domains/shell/utils/parsers';
import { readStorage, writeStorage } from '@/shared/utils/storage';

const storageKey = 'tektite.sidebar.collapsed';

export function useCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => parseCollapsed(readStorage(storageKey)));
  const toggle = () =>
    setCollapsed((current) => {
      writeStorage(storageKey, String(!current));
      return !current;
    });
  return [collapsed, toggle];
}
