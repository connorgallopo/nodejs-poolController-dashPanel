import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export interface QueueRow {
  id: number;
  name: string;
  description?: string;
}

interface LoadQueueProps {
  onLoad: (id: number) => void;
}

// Reads /messages/queues from the dashpanel server and lets the user pick
// one to load into the Send Message Queue. Mirrors loadQueue.widget.js,
// which used a jQuery picklist; we ship a plain accessible <select>.
export function LoadQueue({ onLoad }: LoadQueueProps) {
  const [queues, setQueues] = useState<QueueRow[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const base = import.meta.env.DEV ? 'http://localhost:5150' : '';
    fetch(`${base}/messages/queues`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<QueueRow[]>;
      })
      .then((data) => {
        if (cancelled) return;
        setQueues(data);
        const first = data[0];
        if (first) setSelected(first.id);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'failed to load queues');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">Load Saved Queue</h2>
      {error ? <p className="text-destructive text-xs">Error: {error}</p> : null}
      {queues === null && !error ? (
        <p className="text-muted-foreground text-xs">Loading queues…</p>
      ) : null}
      {queues && queues.length === 0 ? (
        <p className="text-muted-foreground text-xs">No saved queues.</p>
      ) : null}
      {queues && queues.length > 0 ? (
        <select
          aria-label="Saved queue"
          className="bg-background h-8 w-full rounded border px-2 text-sm"
          value={selected ?? ''}
          onChange={(e) => setSelected(Number(e.target.value))}
        >
          {queues.map((q) => (
            <option key={q.id} value={q.id}>
              {q.name}
              {q.description ? ` — ${q.description}` : ''}
            </option>
          ))}
        </select>
      ) : null}
      <div className="flex justify-end">
        <Button
          size="sm"
          disabled={selected === null}
          onClick={() => selected !== null && onLoad(selected)}
        >
          Load Queue
        </Button>
      </div>
    </Card>
  );
}
