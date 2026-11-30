import { createContext, useContext } from 'react';

export type UpdatesState = 'live' | 'paused';

export const UpdatesContext = createContext<UpdatesState>('paused');

export const useUpdates = () => useContext(UpdatesContext);
