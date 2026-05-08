import { describe, it, expect, vi } from 'vitest';
import { useEffect, useState } from 'react';
import { render, screen, act } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { SocketProvider, useSocket } from './socketProvider';
import { mockSocket } from '../test/mockSocket';

function ControllerProbe() {
  const socket = useSocket();
  const [name, setName] = useState<string>('initial');

  useEffect(() => {
    const handler = (data: unknown) => {
      const payload = data as { name?: string };
      setName(payload.name ?? 'unknown');
    };
    socket.on('controller', handler);
    return () => {
      socket.off('controller', handler);
    };
  }, [socket]);

  return <div data-testid="probe">{name}</div>;
}

describe('SocketProvider', () => {
  it('exposes the injected socket and forwards server events to subscribers', () => {
    const mock = mockSocket();
    render(
      <SocketProvider socket={mock as unknown as Socket}>
        <ControllerProbe />
      </SocketProvider>,
    );

    expect(screen.getByTestId('probe').textContent).toBe('initial');

    act(() => {
      mock.emitFromServer('controller', { name: 'njsPC' });
    });

    expect(screen.getByTestId('probe').textContent).toBe('njsPC');
  });

  it('throws when useSocket is called outside the provider', () => {
    function Bare() {
      useSocket();
      return null;
    }
    // React logs the error boundary trace; suppress for clean test output.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Bare />)).toThrow(/useSocket must be used inside SocketProvider/);
    spy.mockRestore();
  });
});
