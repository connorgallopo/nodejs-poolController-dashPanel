import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { EditMessage } from './EditMessage';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';

describe('EditMessage', () => {
  it('emits sendOutboundMessage when Send is pressed', () => {
    const sock = mockSocket();
    const emit = vi.fn();
    const wrapped = {
      ...sock,
      emit: (event: string, ...args: unknown[]) => {
        emit(event, ...args);
        sock.emit(event, ...args);
      },
    };
    render(
      <SocketProvider socket={wrapped as unknown as Socket}>
        <EditMessage initialPayload="1, 2, 3" />
      </SocketProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Send/ }));
    expect(emit).toHaveBeenCalledWith(
      'sendOutboundMessage',
      expect.objectContaining({ payload: [1, 2, 3] }),
    );
  });

  it('rejects payloads with non-byte values', () => {
    render(
      <SocketProvider socket={mockSocket() as unknown as Socket}>
        <EditMessage initialPayload="500, 1" />
      </SocketProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Send/ }));
    expect(screen.getByText(/Payload must be a list of bytes 0-255/)).toBeInTheDocument();
  });
});
