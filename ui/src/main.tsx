import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { routeTree } from '@/routeTree.gen';
import { I18nProvider } from '@/shared/i18n/I18nProvider';
import { activateLocale, defaultLocale } from '@/shared/i18n/i18n';
import { createQueryClient } from '@/shared/query/queryClient';
import '@/shared/styles/global.scss';

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const queryClient = createQueryClient();
const router = createRouter({ routeTree });
const root = document.getElementById('root');

if (root) {
  activateLocale(defaultLocale).then(() => {
    createRoot(root).render(
      <StrictMode>
        <I18nProvider>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </I18nProvider>
      </StrictMode>,
    );
  });
}
