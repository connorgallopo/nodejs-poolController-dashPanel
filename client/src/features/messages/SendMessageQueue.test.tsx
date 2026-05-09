import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { SendMessageQueue } from './SendMessageQueue';
import { SocketProvider } from '@/lib/socketProvider';
import { mockSocket } from '@/test/mockSocket';

describe('SendMessageQueue', () => {
  it('adds and removes queue items', () => {
    render(
      <SocketProvider socket={mockSocket() as unknown as Socket}>
        <SendMessageQueue />
      </SocketProvider>,
    );
    fireEvent.change(screen.getByLabelText('Payload bytes'), { target: { value: '1, 2, 3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('1 2 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText(/Queue is empty/)).toBeInTheDocument();
  });
});
