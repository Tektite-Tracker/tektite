import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { RegistryContext, type Registry } from './registryContext';
import type { Command } from './types';

export function CommandRegistryProvider({ children }: { children: ReactNode }) {
  const [owners, setOwners] = useState<ReadonlyMap<symbol, readonly Command[]>>(new Map());

  const register = useCallback((owner: symbol, commands: readonly Command[]) => {
    setOwners((current) => new Map(current).set(owner, commands));
    return () =>
      setOwners((current) => {
        const next = new Map(current);
        next.delete(owner);
        return next;
      });
  }, []);

  const value = useMemo<Registry>(() => ({ commands: [...owners.values()].flat(), register }), [owners, register]);

  return <RegistryContext.Provider value={value}>{children}</RegistryContext.Provider>;
}
