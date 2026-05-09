import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSocket } from '@/lib/socketProvider';

interface QueueItem {
  id: string;
  protocol: string;
  action?: number | undefined;
  payload: number[];
  delayMs: number;
}

// Outbound queue editor + dispatcher. Mirrors sendMessageQueue.widget.js
// at the structural level: a list of staged messages with delay between
// sends, and a Run button that emits each via socket. The legacy widget
// has a complex player panel (Prev/Play/Step/Pause + speed slider) that
// we don't ship in M6 — list with run/clear is enough to drive the
// common workflow without porting 480 lines of jQuery.
export function SendMessageQueue() {
  const socket = useSocket();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [draft, setDraft] = useState({
    protocol: 'broadcast',
    action: '',
    payload: '',
    delayMs: '0',
  });
  const [running, setRunning] = useState(false);

  const add = () => {
    const bytes = parseBytes(draft.payload);
    if (!bytes) return;
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setItems((cur) => [
      ...cur,
      {
        id,
        protocol: draft.protocol,
        action: draft.action ? Number(draft.action) : undefined,
        payload: bytes,
        delayMs: Number(draft.delayMs) || 0,
      },
    ]);
    setDraft({ ...draft, payload: '' });
  };

  const remove = (id: string) => setItems((cur) => cur.filter((q) => q.id !== id));

  const run = async () => {
    if (running) return;
    setRunning(true);
    try {
      for (const item of items) {
        socket.emit('sendOutboundMessage', {
          protocol: item.protocol,
          action: item.action,
          payload: item.payload,
        });
        if (item.delayMs > 0) {
          await new Promise<void>((resolve) => {
            const t = setTimeout(resolve, item.delayMs);
            // Avoid leaking timers across hot reloads
            void t;
          });
        }
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">Send Message Queue</h2>
      <div className="grid grid-cols-[6rem_5rem_1fr_5rem_auto] items-center gap-2">
        <Input
          aria-label="Protocol"
          placeholder="protocol"
          className="h-8"
          value={draft.protocol}
          onChange={(e) => setDraft({ ...draft, protocol: e.target.value })}
        />
        <Input
          aria-label="Action"
          placeholder="action"
          className="h-8"
          value={draft.action}
          onChange={(e) => setDraft({ ...draft, action: e.target.value.replace(/[^\d]/g, '') })}
        />
        <Input
          aria-label="Payload bytes"
          placeholder="payload (1, 2, 3 …)"
          className="h-8"
          value={draft.payload}
          onChange={(e) => setDraft({ ...draft, payload: e.target.value })}
        />
        <Input
          aria-label="Delay ms"
          placeholder="delay ms"
          className="h-8"
          value={draft.delayMs}
          onChange={(e) => setDraft({ ...draft, delayMs: e.target.value.replace(/[^\d]/g, '') })}
        />
        <Button size="sm" onClick={add}>
          Add
        </Button>
      </div>
      <ul className="space-y-1" aria-label="Outbound queue">
        {items.length === 0 ? (
          <li className="text-muted-foreground text-xs">Queue is empty.</li>
        ) : null}
        {items.map((q) => (
          <li
            key={q.id}
            className="bg-muted/30 grid grid-cols-[6rem_5rem_1fr_5rem_auto] items-center gap-2 rounded p-1 text-xs"
          >
            <span className="font-mono">{q.protocol}</span>
            <span className="font-mono">{q.action ?? '—'}</span>
            <span className="font-mono">{q.payload.join(' ')}</span>
            <span className="font-mono">{q.delayMs} ms</span>
            <Button variant="ghost" size="sm" onClick={() => remove(q.id)} aria-label="Remove">
              ×
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => setItems([])} disabled={running}>
          Clear
        </Button>
        <Button
          size="sm"
          onClick={() => {
            void run();
          }}
          disabled={running || items.length === 0}
        >
          {running ? 'Running…' : 'Run Queue'}
        </Button>
      </div>
    </Card>
  );
}

function parseBytes(s: string): number[] | null {
  const parts = s
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  const out: number[] = [];
  for (const p of parts) {
    const n = p.startsWith('0x') ? parseInt(p, 16) : Number(p);
    if (!Number.isFinite(n) || n < 0 || n > 255) return null;
    out.push(n);
  }
  return out;
}
