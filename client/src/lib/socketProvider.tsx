import { createContext, useContext, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import { createSocket } from './socket';

const SocketContext = createContext<Socket | null>(null);

interface SocketProviderProps {
  children: ReactNode;
  socket?: Socket;
}

export function SocketProvider({ children, socket }: SocketProviderProps) {
  const value = useMemo(() => socket ?? createSocket(), [socket]);
  useEffect(() => {
    return () => {
      // Only close sockets we created. Tests inject their own and manage lifecycle.
      if (!socket) value.close();
    };
  }, [socket, value]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket(): Socket {
  const s = useContext(SocketContext);
  if (!s) throw new Error('useSocket must be used inside SocketProvider');
  return s;
}
