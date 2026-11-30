import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: '../openapi.json',
  output: { path: 'src/shared/api/generated' },
  plugins: [
    '@hey-api/typescript',
    { name: 'zod', compatibilityVersion: 4 },
    '@hey-api/sdk',
    { name: '@hey-api/client-fetch', runtimeConfigPath: '@/shared/api/client' },
    '@tanstack/react-query',
  ],
});
