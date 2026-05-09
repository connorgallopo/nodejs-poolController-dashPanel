import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSocket } from '@/lib/socketProvider';

interface EditMessageProps {
  // Optional initial bytes seeded from the message-detail "push to send queue"
  // flow. Comma- or space-separated bytes accepted.
  initialPayload?: string;
  onSent?: () => void;
}

// Editor for a single outbound RS485 message. Mirrors the legacy
// editMessage.widget.js form: payload bytes plus optional protocol/action
// hints, with a Send button that emits via socket.
export function EditMessage({ initialPayload = '', onSent }: EditMessageProps) {
  const socket = useSocket();
  const [protocol, setProtocol] = useState('broadcast');
  const [action, setAction] = useState<string>('');
  const [payload, setPayload] = useState(initialPayload);
  const [direction, setDirection] = useState<'in' | 'out'>('out');
  const [error, setError] = useState<string | null>(null);

  const send = () => {
    setError(null);
    const bytes = parseBytes(payload);
    if (!bytes) {
      setError('Payload must be a list of bytes 0-255.');
      return;
    }
    const msg = {
      protocol,
      action: action ? Number(action) : undefined,
      payload: bytes,
      direction,
    };
    if (direction === 'out') socket.emit('sendOutboundMessage', msg);
    else socket.emit('sendInboundMessage', msg);
    onSent?.();
  };

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">Edit Message</h2>
      <Field label="Protocol">
        <Input value={protocol} onChange={(e) => setProtocol(e.target.value)} className="h-8" />
      </Field>
      <Field label="Action (decimal)">
        <Input
          inputMode="numeric"
          value={action}
          onChange={(e) => setAction(e.target.value.replace(/[^\d]/g, ''))}
          className="h-8 w-24"
        />
      </Field>
      <Field label="Direction">
        <select
          aria-label="Direction"
          className="bg-background h-8 rounded border px-2 text-sm"
          value={direction}
          onChange={(e) => setDirection(e.target.value as 'in' | 'out')}
        >
          <option value="out">Outbound (njsPC → bus)</option>
          <option value="in">Inbound (simulated)</option>
        </select>
      </Field>
      <Field label="Payload bytes">
        <Input
          aria-label="Payload bytes"
          placeholder="e.g. 1, 2, 3, 4 or 1 2 3 4"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          className="h-8"
        />
      </Field>
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
      <div className="flex gap-2">
        <Button size="sm" onClick={send}>
          Send
        </Button>
      </div>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] items-center gap-2">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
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
