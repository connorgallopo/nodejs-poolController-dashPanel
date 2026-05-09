import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { SocketProvider } from '@/lib/socketProvider';
import { createQueryClient } from '@/lib/queryClient';
import { SocketSyncMount } from '@/routes/SocketSyncMount';
import { MessageManagerRoute } from '@/routes/MessageManagerRoute';
import '@/themes/tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');
const qc = createQueryClient();

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={qc}>
        <SocketProvider>
          <SocketSyncMount />
          <Toaster />
          <MessageManagerRoute />
        </SocketProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
