import { useEffect, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSocket } from '@/lib/socketProvider';
import { applyFilter, useMessageStore } from './messageStore';
import { type LogMessage } from './types';

const ROW_HEIGHT = 32;

// Live message list. Subscribes to `logMessage` socket events and renders
// the rolling buffer with @tanstack/react-virtual so 10k+ entries stay
// responsive. Mirrors the legacy `messageList.widget.js` UX at a high
// level — port/protocol/action filters and click-to-select — without the
// jQuery filter dialog (those land in M7 follow-ups).
export function MessageList() {
  const socket = useSocket();
  const messages = useMessageStore((s) => s.messages);
  const selectedId = useMessageStore((s) => s.selectedId);
  const filter = useMessageStore((s) => s.filter);
  const paused = useMessageStore((s) => s.paused);
  const addMessage = useMessageStore((s) => s.addMessage);
  const clear = useMessageStore((s) => s.clear);
  const setSelectedId = useMessageStore((s) => s.setSelectedId);
  const setFilter = useMessageStore((s) => s.setFilter);
  const setPaused = useMessageStore((s) => s.setPaused);

  // Live socket subscription — mirrors scripts/messages/messageManager.js
  // at the on('logMessage', …) handler. Each event is a single packet.
  useEffect(() => {
    const onLogMessage = (...args: unknown[]) => {
      const data = args[0] as LogMessage;
      if (data) addMessage(data);
    };
    socket.on('logMessage', onLogMessage);
    return () => {
      socket.off('logMessage', onLogMessage);
    };
  }, [socket, addMessage]);

  const filtered = useMemo(() => applyFilter(messages, filter), [messages, filter]);

  const parentRef = useRef<HTMLDivElement | null>(null);
  const virt = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12,
  });

  // Auto-scroll to the newest row when not paused and the viewport is
  // already near the bottom — keeps live mode usable while still letting
  // users scroll up to inspect history.
  useEffect(() => {
    if (paused) return;
    const el = parentRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < ROW_HEIGHT * 4) {
      virt.scrollToIndex(filtered.length - 1, { align: 'end' });
    }
  }, [filtered.length, paused, virt]);

  return (
    <Card className="flex h-full min-h-0 flex-col p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="mr-2 text-sm font-semibold">
          Messages ({filtered.length.toLocaleString()})
        </h2>
        <Input
          aria-label="Filter messages"
          placeholder="filter…"
          className="h-8 w-40"
          value={filter.search ?? ''}
          onChange={(e) => setFilter({ search: e.target.value })}
        />
        <Button
          variant="outline"
          size="sm"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button variant="outline" size="sm" onClick={clear}>
          Clear
        </Button>
      </div>
      <div
        ref={parentRef}
        className="bg-muted/30 relative h-[480px] flex-1 overflow-auto rounded border"
        role="list"
      >
        <div style={{ height: virt.getTotalSize(), width: '100%', position: 'relative' }}>
          {virt.getVirtualItems().map((row) => {
            const m = filtered[row.index];
            if (!m) return null;
            const isSelected = selectedId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`absolute left-0 right-0 flex items-center gap-3 border-b px-3 text-left text-xs hover:bg-accent/50 ${
                  isSelected ? 'bg-accent' : ''
                }`}
                style={{ height: ROW_HEIGHT, transform: `translateY(${row.start}px)` }}
                role="listitem"
                aria-selected={isSelected}
              >
                <span className="text-muted-foreground w-20 shrink-0 truncate">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
                <span className="w-8 shrink-0 truncate">{m.direction ?? '—'}</span>
                <span className="w-20 shrink-0 truncate">{m.protocol ?? '—'}</span>
                <span className="w-12 shrink-0 truncate">{m.action ?? '—'}</span>
                <span className="text-muted-foreground truncate">
                  {m.isApiCall ? `${m.method ?? ''} ${m.path ?? ''}` : m.payload.join(' ')}
                </span>
              </button>
            );
          })}
        </div>
        {filtered.length === 0 ? (
          <div className="text-muted-foreground absolute inset-0 flex items-center justify-center text-sm">
            No messages yet — start a capture or upload a log.
          </div>
        ) : null}
      </div>
    </Card>
  );
}
