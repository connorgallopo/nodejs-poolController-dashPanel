/// <reference types="vite/client" />
import { io, type Socket } from 'socket.io-client';

let instance: Socket | null = null;

export function getSocket(): Socket {
  if (instance) return instance;
  const url = import.meta.env.DEV ? 'http://localhost:5150' : window.location.origin;
  instance = io(url, {
    reconnection: true,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 20000,
  });
  return instance;
}
