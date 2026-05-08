// Lightweight Socket.IO-compatible mock for unit tests. Real socket.io-client
// instances spin up timers and reconnection logic we don't want firing in
// jsdom. This impl just dispatches handlers synchronously when emitFromServer
// is called, which is enough for testing components that subscribe to events.

type Handler = (...args: unknown[]) => void;

export interface MockSocket {
  on(event: string, h: Handler): void;
  off(event: string, h: Handler): void;
  emit(event: string, ...args: unknown[]): void;
  emitFromServer(event: string, data: unknown): void;
  readonly connected: boolean;
  triggerConnect(): void;
  triggerDisconnect(): void;
}

export function mockSocket(): MockSocket {
  const handlers = new Map<string, Set<Handler>>();
  let connected = false;

  const dispatch = (event: string, args: unknown[]) => {
    const set = handlers.get(event);
    if (!set) return;
    // Snapshot before iteration in case a handler unsubscribes itself.
    for (const h of [...set]) h(...args);
  };

  return {
    on(event, h) {
      let set = handlers.get(event);
      if (!set) {
        set = new Set();
        handlers.set(event, set);
      }
      set.add(h);
    },
    off(event, h) {
      handlers.get(event)?.delete(h);
    },
    emit(event, ...args) {
      // Mirrors socket.io-client.emit: outbound to the server. For tests we
      // surface it as a local event so callers can assert on what was sent.
      dispatch(`__client_emit__:${event}`, args);
    },
    emitFromServer(event, data) {
      dispatch(event, [data]);
    },
    get connected() {
      return connected;
    },
    triggerConnect() {
      connected = true;
      dispatch('connect', []);
    },
    triggerDisconnect() {
      connected = false;
      dispatch('disconnect', []);
    },
  };
}
