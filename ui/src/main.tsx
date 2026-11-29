import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/routes/App';
import '@/shared/styles/global.scss';

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
