import { useEffect, useRef } from 'react';
import { useRegistry } from './registryContext';
import type { Command } from './types';

export function useRegisterCommands(commands: readonly Command[]) {
  const { register } = useRegistry();
  const owner = useRef(Symbol('commands'));
  useEffect(() => register(owner.current, commands), [register, commands]);
}

export const useCommands = () => useRegistry().commands;
