// Tracks which entities have an in-flight mutation so useSocketSync can defer
// applying broadcasts that would otherwise stomp on optimistic updates. See
// spec §7.1 for the full lifecycle.
//
// Keys are strings like 'circuit:6' or 'controller'. Each key tracks one
// mutation id at a time — the most recent mutation wins; pre-existing
// broadcast queues stay attached to the key so any incoming update during
// the new mutation gets drained when the new mutation settles.

const inFlight = new Map<string, string>();
const queues = new Map<string, Array<() => void>>();

export function register(key: string, id: string): void {
  inFlight.set(key, id);
}

export function unregister(key: string, id: string): void {
  if (inFlight.get(key) === id) inFlight.delete(key);
}

export function isInFlight(key: string): boolean {
  return inFlight.has(key);
}

export function enqueue(key: string, fn: () => void): void {
  let q = queues.get(key);
  if (!q) {
    q = [];
    queues.set(key, q);
  }
  q.push(fn);
}

export function drain(key: string): void {
  const q = queues.get(key);
  if (!q) return;
  queues.delete(key);
  for (const fn of q) fn();
}

// Test helper. Production code never resets — we want lifelong continuity.
export function reset(): void {
  inFlight.clear();
  queues.clear();
}
