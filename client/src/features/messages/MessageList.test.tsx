import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { MessageList } from './MessageList';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';
import { useMessageStore } from './messageStore';

function wrap(socket: ReturnType<typeof mockSocket>) {
  return render(
    <SocketProvider socket={socket as unknown as Socket}>
      <MessageList />
    </SocketProvider>,
  );
}

describe('MessageList', () => {
  it('subscribes to logMessage events and renders rows', () => {
    // Reset shared store between cases. Vitest cleanup() doesn't touch
    // module-scoped state.
    act(() => {
      useMessageStore.getState().clear();
    });
    const sock = mockSocket();
    wrap(sock);
    expect(screen.getByText(/Messages/)).toBeInTheDocument();
    act(() => {
      sock.emitFromServer('logMessage', {
        port: 0,
        id: 1,
        proto: 'broadcast',
        dir: 'in',
        pkt: [[], [], [165, 1, 15, 16, 2, 5], [12, 30, 32, 0, 0, 0, 0, 0, 0], []],
        ts: '2026-05-08T01:00:00.000Z',
      });
    });
    expect(screen.getByText(/Messages \(1\)/)).toBeInTheDocument();
  });
});
