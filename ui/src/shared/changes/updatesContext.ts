import { createContext, useContext } from 'react';
import type { UpdatesState } from './useChangeStream';

export const UpdatesContext = createContext<UpdatesState>('paused');

export const useUpdates = () => useContext(UpdatesContext);
