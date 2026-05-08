import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { useConnectionStatus } from './connectionStatus';
import { SocketProvider } from './socketProvider';
import { mockSocket } from '../test/mockSocket';

describe('useConnectionStatus', () => {
  it('starts as connecting and flips to connected on socket connect', () => {
    const sock = mockSocket();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SocketProvider socket={sock as unknown as Socket}>{children}</SocketProvider>
    );
    const { result } = renderHook(() => useConnectionStatus(), { wrapper });

    expect(result.current).toBe('connecting');

    act(() => {
      sock.triggerConnect();
    });
    expect(result.current).toBe('connected');

    act(() => {
      sock.triggerDisconnect();
    });
    expect(result.current).toBe('disconnected');
  });
});
