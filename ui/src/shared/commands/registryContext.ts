import { createContext, useContext } from 'react';
import type { Command } from './types';

export type Registry = {
  commands: readonly Command[];
  register: (owner: symbol, commands: readonly Command[]) => () => void;
};

export const RegistryContext = createContext<Registry | null>(null);

export const useRegistry = () => {
  const registry = useContext(RegistryContext);
  if (!registry) throw new Error('CommandRegistryProvider is missing');
  return registry;
};
