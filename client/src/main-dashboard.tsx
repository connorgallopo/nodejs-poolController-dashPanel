import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { SocketProvider } from '@/lib/socketProvider';
import { PreviewRoute } from '@/routes/PreviewRoute';
import '@/themes/tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <SocketProvider>
        <PreviewRoute />
      </SocketProvider>
    </ThemeProvider>
  </StrictMode>,
);
