import { createContext, useContext, useEffect, useRef } from 'react';
import type { IconName } from '@/shared/components/Icon/icons';

export type Command = {
  id: string;
  label: string;
  icon: IconName;
  hint?: string;
  keywords?: readonly string[];
  run: () => void;
};

export type Registry = {
  commands: readonly Command[];
  register: (owner: symbol, commands: readonly Command[]) => () => void;
};

export const RegistryContext = createContext<Registry | null>(null);

const useRegistry = () => {
  const registry = useContext(RegistryContext);
  if (!registry) throw new Error('CommandRegistryProvider is missing');
  return registry;
};

export function useRegisterCommands(commands: readonly Command[]) {
  const { register } = useRegistry();
  const owner = useRef(Symbol('commands'));
  useEffect(() => register(owner.current, commands), [register, commands]);
}

export const useCommands = () => useRegistry().commands;
