import { useState } from 'react';

const storageKey = 'tektite.sidebar.collapsed';

const read = () => {
  try {
    return window.localStorage.getItem(storageKey) === 'true';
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
