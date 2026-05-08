/// <reference types="vite/client" />
import { io, type Socket } from 'socket.io-client';

export function createSocket(): Socket {
  const url = import.meta.env.DEV ? 'http://localhost:5150' : window.location.origin;
  return io(url, {
    reconnection: true,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 20000,
  });
}
