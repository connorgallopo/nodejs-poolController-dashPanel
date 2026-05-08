import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';
import type { Delays } from '@/lib/schemas';
import { SystemDelaysPanel } from './SystemDelaysPanel';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const sock = mockSocket();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>
      <SocketProvider socket={sock as unknown as Socket}>{children}</SocketProvider>
    </QueryClientProvider>
  );
  return { qc, sock, wrapper };
}

describe('SystemDelaysPanel', () => {
  it('renders the placeholder while delays are still loading', () => {
    const { wrapper: Wrapper } = harness();
    render(
      <Wrapper>
        <SystemDelaysPanel />
      </Wrapper>,
    );
    expect(screen.getByText(/Waiting for delay data/i)).toBeInTheDocument();
  });

  it('shows the cancel button only when delays are active', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Delays>(['system', 'delays'], { valveDelay: true, delayTime: 30 });
    render(
      <Wrapper>
        <SystemDelaysPanel />
      </Wrapper>,
    );
    expect(screen.getByRole('button', { name: /Cancel Delays/i })).toBeInTheDocument();
  });

  it('hides the cancel button when no delay flags are set', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Delays>(['system', 'delays'], { delayTime: 0 });
    render(
      <Wrapper>
        <SystemDelaysPanel />
      </Wrapper>,
    );
    expect(screen.queryByRole('button', { name: /Cancel Delays/i })).not.toBeInTheDocument();
  });
});
