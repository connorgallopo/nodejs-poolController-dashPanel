import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import { MessageManagerHeader } from './MessageManagerHeader';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';

describe('MessageManagerHeader', () => {
  it('renders the title alongside the injected controller name', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const sock = mockSocket();
    render(
      <QueryClientProvider client={qc}>
        <SocketProvider socket={sock as unknown as Socket}>
          <MessageManagerHeader equipment={{ name: 'Backyard', softwareVersion: '1.2.3' }} />
        </SocketProvider>
      </QueryClientProvider>,
    );
    expect(screen.getByText('Message Manager')).toBeInTheDocument();
    expect(screen.getByText(/Backyard/)).toBeInTheDocument();
  });
});
