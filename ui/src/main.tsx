import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/routes/App';
import { I18nProvider } from '@/shared/i18n/I18nProvider';
import { activateLocale, defaultLocale } from '@/shared/i18n/i18n';
import '@/shared/styles/global.scss';

const root = document.getElementById('root');

if (root) {
  activateLocale(defaultLocale).then(() => {
    createRoot(root).render(
      <StrictMode>
        <I18nProvider>
          <App />
        </I18nProvider>
      </StrictMode>,
    );
  });
}
