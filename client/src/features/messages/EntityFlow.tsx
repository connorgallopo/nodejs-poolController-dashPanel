import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { useMessageStore } from './messageStore';
import { extractEntityState, type EntityType } from './entityFlowParser';
import { type NormalizedMessage } from './types';

const ENTITY_TYPE_OPTIONS: { value: EntityType; label: string; defaultId: number }[] = [
  { value: 'circuits', label: 'Circuit', defaultId: 6 },
  { value: 'features', label: 'Feature', defaultId: 129 },
  { value: 'temps', label: 'Temp Sensor', defaultId: 1 },
  { value: 'bodySettings', label: 'Body Settings', defaultId: 1 },
  { value: 'bodyState', label: 'Body State', defaultId: 1 },
  { value: 'heatModes', label: 'Heat Mode', defaultId: 1 },
];

interface FlowRow {
  index: number;
  message: NormalizedMessage;
  state: boolean | number | null;
  stateType: string | undefined;
  isAuthoritative: boolean;
  isCommand: boolean | undefined;
  flags: { type: string; text: string }[];
  bytes: { offset: number; value: number; isRelevant: boolean; label?: string }[] | null;
}

// Entity-centric view of the captured packet stream. Lifts the entity
// type/ID picker from entityFlow.widget.js and runs every message through
// extractEntityState, then tabulates non-null results. Flame-graph spans
// (Flow Timeline) are deferred — the parser surface is what M6 commits
// to here, the visualization can iterate without reshaping the data.
export function EntityFlow() {
  const messages = useMessageStore((s) => s.messages);
  const [entityType, setEntityType] = useState<EntityType>('circuits');
  const [entityId, setEntityId] = useState<number>(6);
  const [isV3, setIsV3] = useState(false);

  const rows = useMemo<FlowRow[]>(() => {
    const out: FlowRow[] = [];
    messages.forEach((msg, i) => {
      const r = extractEntityState(
        {
          isValid: msg.isValid,
          _id: typeof msg.id === 'number' ? msg.id : undefined,
          portId: msg.portId,
          responseFor: null,
          protocol: msg.protocol,
          direction: msg.direction,
          padding: msg.padding,
          preamble: msg.preamble,
          header: msg.header,
          payload: msg.payload,
          term: msg.term,
          timestamp: msg.timestamp,
        },
        entityType,
        entityId,
        { isV3 },
      );
      if (!r) return;
      out.push({
        index: i,
        message: msg,
        state: r.state,
        stateType: r.stateType,
        isAuthoritative: r.isAuthoritative,
        isCommand: r.isCommand,
        flags: r.flags ?? [],
        bytes: r.bytes,
      });
    });
    return out;
  }, [messages, entityType, entityId, isV3]);

  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold">Entity Flow</h2>
        <select
          aria-label="Entity type"
          className="bg-background h-8 rounded border px-2 text-sm"
          value={entityType}
          onChange={(e) => {
            const next = e.target.value as EntityType;
            setEntityType(next);
            const def = ENTITY_TYPE_OPTIONS.find((o) => o.value === next);
            if (def) setEntityId(def.defaultId);
          }}
        >
          {ENTITY_TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          aria-label="Entity ID"
          className="bg-background h-8 w-20 rounded border px-2 text-sm"
          inputMode="numeric"
          value={entityId}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) setEntityId(v);
          }}
        />
        <label className="flex items-center gap-1 text-xs">
          <input type="checkbox" checked={isV3} onChange={(e) => setIsV3(e.target.checked)} />
          v3.004+ offsets
        </label>
        <span className="text-muted-foreground text-xs">{rows.length} hits</span>
      </div>
      <div className="bg-muted/30 max-h-[480px] overflow-auto rounded border">
        <table className="w-full text-xs">
          <thead className="bg-background sticky top-0">
            <tr className="text-left">
              <th className="px-2 py-1">#</th>
              <th className="px-2 py-1">Time</th>
              <th className="px-2 py-1">Action</th>
              <th className="px-2 py-1">Direction</th>
              <th className="px-2 py-1">State</th>
              <th className="px-2 py-1">Relevant Bytes</th>
              <th className="px-2 py-1">Flags</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.index}-${r.message.id}`} className="border-t">
                <td className="px-2 py-1 font-mono">{r.index}</td>
                <td className="px-2 py-1 font-mono">
                  {new Date(r.message.timestamp).toLocaleTimeString()}
                </td>
                <td className="px-2 py-1">{r.message.action ?? '—'}</td>
                <td className="px-2 py-1">{r.message.direction ?? '—'}</td>
                <td className="px-2 py-1 font-mono">{formatState(r.state, r.isCommand)}</td>
                <td className="px-2 py-1 font-mono">
                  {r.bytes
                    ? r.bytes.map((b) => (
                        <span
                          key={`${r.index}-${b.offset}`}
                          className={`mr-1 inline-block rounded px-1 ${
                            b.isRelevant ? 'bg-primary/20 font-bold' : 'bg-muted'
                          }`}
                          title={`offset ${b.offset}${b.label ? ` (${b.label})` : ''}`}
                        >
                          {b.value}
                        </span>
                      ))
                    : '—'}
                </td>
                <td className="px-2 py-1">
                  {r.flags.map((f, i) => (
                    <span
                      key={i}
                      className={`mr-1 inline-block rounded px-1 text-[10px] ${flagClass(f.type)}`}
                    >
                      {f.text}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="text-muted-foreground px-2 py-3 text-center" colSpan={7}>
                  No packets matched. Pick a different entity, capture more traffic, or upload a
                  log.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function formatState(state: boolean | number | null, isCommand?: boolean): string {
  const arrow = isCommand ? '→' : '';
  if (state === null) return '—';
  if (typeof state === 'boolean') return arrow + (state ? 'ON' : 'OFF');
  return arrow + String(state);
}

function flagClass(type: string): string {
  switch (type) {
    case 'success':
      return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
    case 'warning':
      return 'bg-amber-500/20 text-amber-800 dark:text-amber-300';
    case 'info':
    default:
      return 'bg-sky-500/20 text-sky-800 dark:text-sky-300';
  }
}
