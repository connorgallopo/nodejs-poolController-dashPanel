import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/themes/ThemeProvider';
import '@/themes/tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <div className="p-6">
        <h1 className="text-2xl">message manager (M6)</h1>
      </div>
    </ThemeProvider>
  </StrictMode>,
);
