import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import { AppHeader } from './AppHeader';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const sock = mockSocket();
  return render(
    <QueryClientProvider client={qc}>
      <SocketProvider socket={sock as unknown as Socket}>{node}</SocketProvider>
    </QueryClientProvider>,
  );
}

describe('AppHeader', () => {
  it('renders the controller name from the injected fixture', () => {
    wrap(<AppHeader equipment={{ name: 'Backyard', softwareVersion: '1.2.3' }} />);
    expect(screen.getByText('Backyard')).toBeInTheDocument();
    expect(screen.getByText('v1.2.3')).toBeInTheDocument();
  });
});
