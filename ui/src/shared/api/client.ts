import type { CreateClientConfig } from './generated/client.gen';

export const defaultApiUrl = 'http://127.0.0.1:7878';

export const createClientConfig: CreateClientConfig = (config) => ({
  ...config,
  baseUrl: import.meta.env.VITE_API_URL ?? defaultApiUrl,
});
