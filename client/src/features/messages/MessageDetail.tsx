import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { useMessageStore } from './messageStore';
import { type NormalizedMessage } from './types';

// Renders byte-by-byte detail for the currently selected message. The
// legacy widget at scripts/messages/messageList/messageDetail.widget.js
// also resolves source/dest/action names against the protocol catalog —
// for the React port we ship the structural layout and leave name
// resolution as an M7 follow-up so we don't reimplement the 470-line
// helpers.js context engine here.
export function MessageDetail() {
  const messages = useMessageStore((s) => s.messages);
  const selectedId = useMessageStore((s) => s.selectedId);

  const selected = useMemo<NormalizedMessage | null>(() => {
    if (selectedId === null) return null;
    return messages.find((m) => m.id === selectedId) ?? null;
  }, [messages, selectedId]);

  if (!selected) {
    return (
      <Card className="text-muted-foreground flex h-full items-center justify-center p-6 text-sm">
        Select a message from the list to inspect bytes.
      </Card>
    );
  }

  if (selected.isApiCall) {
    return (
      <Card className="space-y-2 p-4 text-xs">
        <h2 className="text-sm font-semibold">API Call</h2>
        <Row label="Timestamp" value={selected.timestamp} />
        <Row label="Requestor" value={selected.requestor ?? '—'} />
        <Row label="Method" value={selected.method ?? '—'} />
        <Row label="Path" value={selected.path ?? '—'} />
        <Row label="Body" value={JSON.stringify(selected.body ?? null, null, 2)} pre />
      </Card>
    );
  }

  return (
    <Card className="space-y-2 p-4 text-xs">
      <h2 className="text-sm font-semibold">Message Details</h2>
      <Row label="Timestamp" value={selected.timestamp} />
      <Row label="Port" value={String(selected.portId ?? '—')} />
      <Row label="Protocol" value={selected.protocol ?? '—'} />
      <Row label="Direction" value={selected.direction ?? '—'} />
      <Row label="Source / Dest" value={`${selected.source ?? '—'} → ${selected.dest ?? '—'}`} />
      <Row label="Action" value={String(selected.action ?? '—')} />
      <ByteRow label="Padding" bytes={selected.padding} />
      <ByteRow label="Preamble" bytes={selected.preamble} />
      <ByteRow label="Header" bytes={selected.header} />
      <ByteRow label="Payload" bytes={selected.payload} highlight />
      <ByteRow label="Term" bytes={selected.term} />
    </Card>
  );
}

function Row({ label, value, pre }: { label: string; value: string; pre?: boolean }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-2">
      <span className="text-muted-foreground">{label}:</span>
      {pre ? (
        <pre className="bg-muted/40 max-h-48 overflow-auto rounded p-2 text-[10px]">{value}</pre>
      ) : (
        <span className="font-mono">{value}</span>
      )}
    </div>
  );
}

function ByteRow({
  label,
  bytes,
  highlight,
}: {
  label: string;
  bytes: number[];
  highlight?: boolean;
}) {
  return (
    <div className="grid grid-cols-[6rem_1fr] items-start gap-2">
      <span className="text-muted-foreground">{label}:</span>
      <div className={`flex flex-wrap gap-1 font-mono ${highlight ? 'text-primary' : ''}`}>
        {bytes.length === 0 ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          bytes.map((b, i) => (
            <span
              key={`${label}-${i}`}
              title={`offset ${i}: 0x${b.toString(16).padStart(2, '0')}`}
              className="bg-muted/40 rounded px-1"
            >
              {b}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
