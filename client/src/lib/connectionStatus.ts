import { useEffect, useState } from 'react';
import { useSocket } from './socketProvider';

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';

// Subscribes to socket connect/disconnect/connect_error and exposes the
// current connection state. New connections start as 'connecting' until the
// first `connect` arrives. After a 'connect_error' or 'disconnect' the state
// flips to 'disconnected' until the next 'connect'.
export function useConnectionStatus(): ConnectionState {
  const socket = useSocket();
  const [state, setState] = useState<ConnectionState>(() =>
    socket.connected ? 'connected' : 'connecting',
  );

  useEffect(() => {
    const onConnect = () => setState('connected');
    const onDisconnect = () => setState('disconnected');
    const onConnectError = () => setState('disconnected');

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
    };
  }, [socket]);

  return state;
}
