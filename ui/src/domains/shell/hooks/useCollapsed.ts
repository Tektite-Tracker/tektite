import { useState } from 'react';
import { parseCollapsed } from '@/domains/shell/utils/parsers';

const storageKey = 'tektite.sidebar.collapsed';

const read = () => {
  try {
    return parseCollapsed(window.localStorage.getItem(storageKey));
  } catch {
    return false;
  }
};

export function useCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(read);
  const toggle = () =>
    setCollapsed((current) => {
      try {
        window.localStorage.setItem(storageKey, String(!current));
      } catch {
        return !current;
      }
      return !current;
    });
  return [collapsed, toggle];
}
