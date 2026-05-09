import { create } from 'zustand';
import {
  normalizeMessage,
  type LogMessage,
  type MessageFilter,
  type NormalizedMessage,
} from './types';

// Cap so the in-memory ring doesn't blow up during a long capture session.
// Legacy widget kept ~10k; we mirror that.
const MAX_MESSAGES = 10000;

interface MessageStore {
  messages: NormalizedMessage[];
  selectedId: number | string | null;
  filter: MessageFilter;
  paused: boolean;
  receiving: boolean;
  loadedFilename: string | null;

  addMessage: (raw: LogMessage) => void;
  addBulk: (raws: LogMessage[]) => void;
  clear: () => void;
  setSelectedId: (id: number | string | null) => void;
  setFilter: (next: Partial<MessageFilter>) => void;
  setPaused: (paused: boolean) => void;
  setReceiving: (receiving: boolean) => void;
  setLoadedFilename: (name: string | null) => void;
}

export const useMessageStore = create<MessageStore>((set) => ({
  messages: [],
  selectedId: null,
  filter: {},
  paused: false,
  receiving: false,
  loadedFilename: null,

  addMessage: (raw) =>
    set((state) => {
      if (state.paused) return state;
      const next = [...state.messages, normalizeMessage(raw, state.messages.length)];
      if (next.length > MAX_MESSAGES) next.splice(0, next.length - MAX_MESSAGES);
      return { messages: next };
    }),
  addBulk: (raws) =>
    set((state) => {
      const start = state.messages.length;
      const incoming = raws.map((r, i) => normalizeMessage(r, start + i));
      const next = [...state.messages, ...incoming];
      if (next.length > MAX_MESSAGES) next.splice(0, next.length - MAX_MESSAGES);
      return { messages: next };
    }),
  clear: () => set({ messages: [], selectedId: null }),
  setSelectedId: (selectedId) => set({ selectedId }),
  setFilter: (next) => set((state) => ({ filter: { ...state.filter, ...next } })),
  setPaused: (paused) => set({ paused }),
  setReceiving: (receiving) => set({ receiving }),
  setLoadedFilename: (loadedFilename) => set({ loadedFilename }),
}));

// Helper used by the list widget. Pure so it can be memoized in selectors.
export function applyFilter(msgs: NormalizedMessage[], filter: MessageFilter): NormalizedMessage[] {
  if (
    !filter.protocol &&
    typeof filter.action !== 'number' &&
    typeof filter.port !== 'number' &&
    !filter.direction &&
    !filter.search
  ) {
    return msgs;
  }
  const search = filter.search?.toLowerCase() ?? '';
  return msgs.filter((m) => {
    if (filter.protocol && m.protocol !== filter.protocol) return false;
    if (typeof filter.action === 'number' && m.action !== filter.action) return false;
    if (typeof filter.port === 'number' && m.portId !== filter.port) return false;
    if (filter.direction && m.direction !== filter.direction) return false;
    if (search) {
      const hay = [
        m.protocol,
        m.direction,
        m.method,
        m.path,
        String(m.action ?? ''),
        String(m.portId ?? ''),
        m.payload.join(','),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}
