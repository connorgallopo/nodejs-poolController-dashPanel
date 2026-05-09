// Shared types for the Message Manager UI. The shapes mirror what the
// `logMessage` socket event delivers in production — see
// scripts/messages/messageManager.js (legacy) for the full envelope.

export interface LogMessage {
  isValid?: boolean;
  _id?: number;
  id?: number;
  portId?: number;
  port?: number;
  responseFor?: unknown;
  for?: unknown;
  protocol?: string;
  proto?: string;
  direction?: 'in' | 'out';
  dir?: 'in' | 'out';
  padding?: number[];
  preamble?: number[];
  header?: number[];
  payload?: number[];
  term?: number[];
  timestamp?: string;
  ts?: string;
  // API-call envelope variant
  requestor?: string;
  method?: string;
  path?: string;
  body?: unknown;
  pkt?: number[][];
}

// Normalized shape used by the React widgets; collapses the various
// envelope spellings the legacy code emits.
export interface NormalizedMessage {
  id: number | string;
  portId: number | undefined;
  protocol: string | undefined;
  direction: 'in' | 'out' | undefined;
  source: number | undefined;
  dest: number | undefined;
  action: number | undefined;
  header: number[];
  payload: number[];
  padding: number[];
  preamble: number[];
  term: number[];
  timestamp: string;
  isValid: boolean;
  isApiCall: boolean;
  requestor?: string | undefined;
  method?: string | undefined;
  path?: string | undefined;
  body?: unknown;
}

// Convert any inbound logMessage to the normalized shape.
export function normalizeMessage(raw: LogMessage, fallbackId: number): NormalizedMessage {
  const proto = raw.protocol ?? raw.proto;
  const direction = raw.direction ?? raw.dir;
  const ts = raw.timestamp ?? raw.ts ?? new Date().toISOString();
  const id = raw._id ?? raw.id ?? fallbackId;

  // Two layouts arrive: pre-split fields (header/payload/...) or `pkt` array.
  let header = raw.header ?? [];
  let payload = raw.payload ?? [];
  let padding = raw.padding ?? [];
  let preamble = raw.preamble ?? [];
  let term = raw.term ?? [];
  if (raw.pkt && Array.isArray(raw.pkt)) {
    padding = raw.pkt[0] ?? padding;
    preamble = raw.pkt[1] ?? preamble;
    header = raw.pkt[2] ?? header;
    payload = raw.pkt[3] ?? payload;
    term = raw.pkt[4] ?? term;
  }

  // Header layout: [165, proto, dest, src, action, dataLen]. Some preamble
  // widgets shove the leading 165 into header[0]; either way, dest/src/action
  // are at the same indices once the [165] is in place.
  const dest = header.length > 2 ? header[2] : undefined;
  const source = header.length > 3 ? header[3] : undefined;
  const action = header.length > 4 ? header[4] : undefined;

  return {
    id,
    portId: raw.portId ?? raw.port,
    protocol: proto,
    direction,
    source,
    dest,
    action,
    header,
    payload,
    padding,
    preamble,
    term,
    timestamp: ts,
    isValid: raw.isValid ?? true,
    isApiCall: proto === 'api',
    requestor: raw.requestor,
    method: raw.method,
    path: raw.path,
    body: raw.body,
  };
}

export interface MessageFilter {
  protocol?: string;
  action?: number;
  port?: number;
  direction?: 'in' | 'out';
  search?: string;
}
