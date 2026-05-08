import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { PreviewRoute } from '@/routes/PreviewRoute';
import '@/themes/tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <PreviewRoute />
    </ThemeProvider>
  </StrictMode>,
);
