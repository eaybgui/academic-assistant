import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter } from 'react-router';
import App from './App';
import { CheckRunProvider } from './features/check-run/CheckRunProvider';
import { SyncProvider } from './features/sync/SyncProvider';
import { applyTheme, readThemePreference, resolveTheme, systemPrefersDark } from './features/theme/useTheme';
import './index.css';

// Theme the document before the first render so a dark preference never flashes light.
applyTheme(resolveTheme(readThemePreference(), systemPrefersDark()));

const queryClient = new QueryClient();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <CheckRunProvider>
        <SyncProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </SyncProvider>
      </CheckRunProvider>
    </QueryClientProvider>
  </StrictMode>,
);
