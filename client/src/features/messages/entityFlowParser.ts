// Entity flow parser — TypeScript port of the legacy IIFE in
// scripts/messages/entityFlow/entityFlow.widget.js (`_parsePacketLog`)
// and scripts/messages/entityFlow/intellicenterMappings.js
// (`IntelliCenterEntityMapper.extractEntityState`).
//
// Strategy A from tests/fixtures/entityFlow/PARSER_ENTRY.md: the legacy
// implementation is plain ES5 with one window-global side effect, so the
// port is mechanical. Behavior is preserved bit-for-bit so the parity
// snapshots (when captured) match the jQuery widget's output.

export interface RawLogEntry {
  id?: number;
  port?: number;
  portId?: number;
  valid?: boolean;
  dir?: 'in' | 'out';
  proto?: string;
  for?: unknown;
  pkt?: number[][];
  ts?: string;
}

export interface Packet {
  isValid: boolean;
  _id: number | undefined;
  portId: number | undefined;
  responseFor: unknown;
  protocol: string | undefined;
  direction: 'in' | 'out' | undefined;
  padding: number[];
  preamble: number[];
  header: number[];
  payload: number[];
  term: number[];
  timestamp: string | undefined;
}

export interface RelevantByte {
  offset: number;
  value: number;
  isRelevant: boolean;
  label?: string;
}

export type StateType =
  | 'boolean'
  | 'temperature'
  | 'bodySettings'
  | 'bodyState'
  | 'bodyCommand'
  | 'heatMode'
  | 'request'
  | 'ack';

export interface ExtractionResult {
  state: boolean | number | null;
  stateType?: StateType | undefined;
  bytes: RelevantByte[] | null;
  bitDetails: string | null;
  isAuthoritative: boolean;
  isCommand?: boolean | undefined;
  flags: { type: string; text: string }[];
  byteOffset?: number | null | undefined;
  bitOffset?: number | null | undefined;
  rawByte?: number | undefined;
  setpoint?: number | null | undefined;
  coolSetpoint?: number | null | undefined;
  heatMode?: number | null | undefined;
  heatModeName?: string | null | undefined;
}

export type EntityType =
  | 'features'
  | 'circuits'
  | 'temps'
  | 'bodySettings'
  | 'bodyState'
  | 'heatModes';

export interface ExtractOptions {
  isV3?: boolean;
}

// `noUncheckedIndexedAccess` makes every array read possibly-undefined.
// The mapper bounds-checks before reading, so a tiny coercion helper is
// less noisy than asserting at every call site.
function at(arr: number[], i: number): number {
  return arr[i] as number;
}

// ──────────────────────────────────────────────────────────────────────
// Packet log parsing — mirrors _parsePacketLog at entityFlow.widget.js:843.
// ──────────────────────────────────────────────────────────────────────
export function parsePacketLog(input: string | Uint8Array | ArrayBuffer): Packet[] {
  let text: string;
  if (typeof input === 'string') {
    text = input;
  } else if (input instanceof Uint8Array) {
    text = new TextDecoder('utf-8').decode(input);
  } else {
    text = new TextDecoder('utf-8').decode(new Uint8Array(input));
  }

  const out: Packet[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (typeof raw !== 'string') continue;
    const line = raw.trim();
    if (!line) continue;
    let entry: RawLogEntry;
    try {
      entry = JSON.parse(line) as RawLogEntry;
    } catch {
      continue;
    }
    if (!entry.pkt || entry.pkt.length < 4) continue;
    const term = entry.pkt.length >= 5 ? entry.pkt[4] || [] : [];
    out.push({
      isValid: typeof entry.valid !== 'undefined' ? !!entry.valid : true,
      _id: entry.id,
      portId: typeof entry.port !== 'undefined' ? entry.port : entry.portId,
      responseFor: entry.for ?? null,
      protocol: entry.proto,
      direction: entry.dir,
      padding: entry.pkt[0] || [],
      preamble: entry.pkt[1] || [],
      header: entry.pkt[2] || [],
      payload: entry.pkt[3] || [],
      term,
      timestamp: entry.ts,
    });
  }
  return out;
}

// ──────────────────────────────────────────────────────────────────────
// Lookup tables — verbatim from intellicenterMappings.js.
// ──────────────────────────────────────────────────────────────────────
interface FeatureOffset {
  featureStart: number;
  featureLength: number;
  isAuthoritative: boolean;
  featureIdByte?: number;
  featureStateByte?: number;
  isSingleFeature?: boolean;
}

const FEATURE_OFFSETS: { [k: string]: FeatureOffset } = {
  '2': { featureStart: 7, featureLength: 2, isAuthoritative: false },
  '204': { featureStart: 9, featureLength: 4, isAuthoritative: false },
  '30_15': { featureStart: 9, featureLength: 4, isAuthoritative: true },
  '168_15': { featureStart: 9, featureLength: 4, isAuthoritative: false },
};

interface CircuitOffset {
  circuitStart: number;
  circuitLength: number;
  isAuthoritative: boolean;
}

const CIRCUIT_OFFSETS: { [k: string]: CircuitOffset } = {
  '2': { circuitStart: 2, circuitLength: 5, isAuthoritative: false },
  '30_15': { circuitStart: 3, circuitLength: 5, isAuthoritative: true },
  '168_15': { circuitStart: 3, circuitLength: 5, isAuthoritative: false },
};

interface TempOffset {
  sensors: { [id: number]: { byte: number; name: string } };
  isAuthoritative: boolean;
}

const TEMP_OFFSETS: { [k: string]: TempOffset } = {
  '2': {
    sensors: {
      1: { byte: 14, name: 'Water Sensor 1 (Pool)' },
      2: { byte: 15, name: 'Water Sensor 2 (Spa)' },
      3: { byte: 18, name: 'Air' },
      4: { byte: 19, name: 'Solar Sensor 1' },
      5: { byte: 17, name: 'Solar Sensor 2' },
      6: { byte: 20, name: 'Water Sensor 3' },
      7: { byte: 21, name: 'Water Sensor 4' },
    },
    isAuthoritative: false,
  },
  '204': { sensors: {}, isAuthoritative: false },
};

interface BodySettingsOffset {
  setpoint: number;
  coolSetpoint: number;
  heatMode: number;
}

interface BodySettingsBlock {
  pool: BodySettingsOffset;
  spa: BodySettingsOffset;
  v3Pool?: BodySettingsOffset;
  v3Spa?: BodySettingsOffset;
  isAuthoritative: boolean;
  isWireless: boolean;
}

const BODY_SETTINGS_OFFSETS: { '30_0': BodySettingsBlock; '168_0': BodySettingsBlock } = {
  '30_0': {
    pool: { setpoint: 19, coolSetpoint: 20, heatMode: 23 },
    spa: { setpoint: 21, coolSetpoint: 22, heatMode: 24 },
    isAuthoritative: true,
    isWireless: false,
  },
  '168_0': {
    pool: { setpoint: 19, coolSetpoint: 20, heatMode: 23 },
    spa: { setpoint: 21, coolSetpoint: 22, heatMode: 24 },
    v3Pool: { setpoint: 20, coolSetpoint: 21, heatMode: 24 },
    v3Spa: { setpoint: 22, coolSetpoint: 23, heatMode: 25 },
    isAuthoritative: false,
    isWireless: true,
  },
};

const HEAT_MODES: { [k: number]: string } = {
  1: 'off',
  2: 'heater',
  3: 'solar',
  4: 'solarpref',
  5: 'ultratemp',
  6: 'ultratemppref',
  7: 'hybheat',
  8: 'hybheatpump',
  9: 'heatpump',
  10: 'hybdual',
  11: 'mtheater',
  25: 'heatpumppref',
};

const ACTION_184_TARGETS: {
  [k: string]: { name: string; stateLabel: (v: number) => string };
} = {
  '168,237': { name: 'Body Toggle', stateLabel: (v) => (v === 1 ? 'ON' : 'OFF') },
  '212,182': { name: 'Body Context', stateLabel: (v) => (v === 255 ? 'OFF ctx' : 'ON ctx') },
  '114,145': { name: 'Body Select', stateLabel: (v) => (v === 0 ? '→Spa' : '→Pool') },
  '94,131': { name: 'Body Mode', stateLabel: (v) => 'mode=' + v },
  '108,225': { name: 'Pool Circuit', stateLabel: (v) => (v === 1 ? 'ON' : 'OFF') },
};

// ──────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────
function actionOf(msg: Packet | (Packet & { action?: number })): number | null {
  const m = msg as Packet & { action?: number };
  if (typeof m.action === 'number') return m.action;
  if (m.header && m.header.length > 4) return at(m.header, 4);
  return null;
}

function isCommandPacket(msg: Packet): boolean {
  const header = msg.header;
  if (!header || header.length < 4) return false;
  const dest = at(header, 2);
  const src = at(header, 3);
  const isOcpDest = dest === 0 || dest === 16;
  const isOcpSrc = src === 0 || src === 16;
  return isOcpDest && !isOcpSrc;
}

function formatBitDetails(byteValue: number, relevantBit: number, featureId: number): string {
  const bits: string[] = [];
  for (let i = 7; i >= 0; i--) {
    const isSet = (byteValue & (1 << i)) !== 0;
    let s = isSet ? '1' : '0';
    if (i === relevantBit) s = '<span class="bit-highlight">' + s + '</span>';
    bits.push(s);
  }
  return (
    bits.join('') + ' <span class="bit-legend">(bit' + relevantBit + '=F' + featureId + ')</span>'
  );
}

function formatCircuitBitDetails(
  byteValue: number,
  relevantBit: number,
  circuitId: number,
): string {
  const bits: string[] = [];
  for (let i = 7; i >= 0; i--) {
    const isSet = (byteValue & (1 << i)) !== 0;
    let s = isSet ? '1' : '0';
    if (i === relevantBit) s = '<span class="bit-highlight">' + s + '</span>';
    bits.push(s);
  }
  return (
    bits.join('') + ' <span class="bit-legend">(bit' + relevantBit + '=C' + circuitId + ')</span>'
  );
}

// ──────────────────────────────────────────────────────────────────────
// Extractors
// ──────────────────────────────────────────────────────────────────────
function extractAction2FeatureState(msg: Packet, featureId: number): ExtractionResult | null {
  const payload = msg.payload;
  const off = FEATURE_OFFSETS['2'] as FeatureOffset;
  if (featureId < 129 || featureId > 144) return null;
  const featureOffset = featureId - 129;
  const byteIndex = Math.floor(featureOffset / 8);
  const bitIndex = featureOffset % 8;
  const payloadByteIndex = off.featureStart + byteIndex;
  if (payloadByteIndex >= payload.length) return null;
  const featureByte = at(payload, payloadByteIndex);
  const isOn = (featureByte & (1 << bitIndex)) !== 0;
  const relevantBytes: RelevantByte[] = [];
  for (let i = 0; i < off.featureLength && off.featureStart + i < payload.length; i++) {
    relevantBytes.push({
      offset: off.featureStart + i,
      value: at(payload, off.featureStart + i),
      isRelevant: i === byteIndex,
    });
  }
  const flagText = featureId <= 136 ? 'byte7' : 'byte8';
  return {
    state: isOn,
    bytes: relevantBytes,
    bitDetails: formatBitDetails(featureByte, bitIndex, featureId),
    isAuthoritative: false,
    flags: [{ type: 'info', text: flagText }],
    byteOffset: payloadByteIndex,
    bitOffset: bitIndex,
    rawByte: featureByte,
  };
}

function extractSingleFeatureState(msg: Packet, featureId: number): ExtractionResult | null {
  const payload = msg.payload;
  if (payload.length < 5) return null;
  const packetFeatureId = at(payload, 3);
  const packetState = at(payload, 4);
  if (packetFeatureId !== featureId) return null;
  const isOn = packetState !== 0;
  return {
    state: isOn,
    bytes: [
      { offset: 3, value: packetFeatureId, isRelevant: true },
      { offset: 4, value: packetState, isRelevant: true },
    ],
    bitDetails: 'Feature ' + featureId + ' = ' + (isOn ? 'ON' : 'OFF'),
    isAuthoritative: false,
    flags: [{ type: 'info', text: 'Single toggle' }],
    byteOffset: 3,
    bitOffset: null,
    rawByte: packetState,
  };
}

function extractFeatureState(msg: Packet, featureId: number): ExtractionResult | null {
  const action = actionOf(msg);
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  let offsets: FeatureOffset | null = null;
  if (action === 2) return extractAction2FeatureState(msg, featureId);
  if (action === 204) offsets = FEATURE_OFFSETS['204'] ?? null;
  else if (action === 30 && at(payload, 0) === 15) offsets = FEATURE_OFFSETS['30_15'] ?? null;
  else if (action === 168 && at(payload, 0) === 15) offsets = FEATURE_OFFSETS['168_15'] ?? null;
  else if (action === 168 && at(payload, 0) === 2) return extractSingleFeatureState(msg, featureId);
  if (!offsets) return null;

  const featureOffset = featureId - 129;
  const byteIndex = Math.floor(featureOffset / 8);
  const bitIndex = featureOffset % 8;
  const payloadByteIndex = offsets.featureStart + byteIndex;
  if (payloadByteIndex >= payload.length) return null;
  const featureByte = at(payload, payloadByteIndex);
  const isOn = (featureByte & (1 << bitIndex)) !== 0;

  const relevantBytes: RelevantByte[] = [];
  for (let i = 0; i < offsets.featureLength && offsets.featureStart + i < payload.length; i++) {
    relevantBytes.push({
      offset: offsets.featureStart + i,
      value: at(payload, offsets.featureStart + i),
      isRelevant: i === byteIndex,
    });
  }
  const flags: { type: string; text: string }[] = [];
  if (offsets.isAuthoritative) flags.push({ type: 'success', text: '✓ authoritative' });
  return {
    state: isOn,
    bytes: relevantBytes,
    bitDetails: formatBitDetails(featureByte, bitIndex, featureId),
    isAuthoritative: offsets.isAuthoritative,
    flags,
    byteOffset: payloadByteIndex,
    bitOffset: bitIndex,
    rawByte: featureByte,
  };
}

function extractSingleCircuitState(msg: Packet, circuitId: number): ExtractionResult | null {
  const payload = msg.payload;
  if (payload.length < 5) return null;
  const packetCircuitId = at(payload, 3);
  const packetState = at(payload, 4);
  if (packetCircuitId !== circuitId) return null;
  const isOn = packetState !== 0;
  return {
    state: isOn,
    bytes: [
      { offset: 3, value: packetCircuitId, isRelevant: true },
      { offset: 4, value: packetState, isRelevant: true },
    ],
    bitDetails: 'Circuit ' + circuitId + ' = ' + (isOn ? 'ON' : 'OFF'),
    isAuthoritative: false,
    flags: [{ type: 'info', text: 'Single toggle' }],
    byteOffset: 3,
    bitOffset: null,
    rawByte: packetState,
  };
}

function extractCircuitState(msg: Packet, circuitId: number): ExtractionResult | null {
  const action = actionOf(msg);
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  if (circuitId < 1 || circuitId > 40) return null;

  let offsets: CircuitOffset | null = null;
  if (action === 2) offsets = CIRCUIT_OFFSETS['2'] ?? null;
  else if (action === 30 && at(payload, 0) === 15) offsets = CIRCUIT_OFFSETS['30_15'] ?? null;
  else if (action === 168 && at(payload, 0) === 15) offsets = CIRCUIT_OFFSETS['168_15'] ?? null;
  else if (action === 168 && at(payload, 0) === 1) return extractSingleCircuitState(msg, circuitId);
  if (!offsets) return null;

  const circuitOffset = circuitId - 1;
  const byteIndex = Math.floor(circuitOffset / 8);
  const bitIndex = circuitOffset % 8;
  const payloadByteIndex = offsets.circuitStart + byteIndex;
  if (payloadByteIndex >= payload.length) return null;
  const circuitByte = at(payload, payloadByteIndex);
  const isOn = (circuitByte & (1 << bitIndex)) !== 0;

  const relevantBytes: RelevantByte[] = [];
  for (let i = 0; i < offsets.circuitLength && offsets.circuitStart + i < payload.length; i++) {
    relevantBytes.push({
      offset: offsets.circuitStart + i,
      value: at(payload, offsets.circuitStart + i),
      isRelevant: i === byteIndex,
    });
  }
  const flags: { type: string; text: string }[] = [];
  if (offsets.isAuthoritative) flags.push({ type: 'success', text: '✓ authoritative' });
  return {
    state: isOn,
    bytes: relevantBytes,
    bitDetails: formatCircuitBitDetails(circuitByte, bitIndex, circuitId),
    isAuthoritative: offsets.isAuthoritative,
    flags,
    byteOffset: payloadByteIndex,
    bitOffset: bitIndex,
    rawByte: circuitByte,
  };
}

function extractTempState(msg: Packet, sensorId: number): ExtractionResult | null {
  const action = actionOf(msg);
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  let offsets: TempOffset | null = null;
  if (action === 2) offsets = TEMP_OFFSETS['2'] ?? null;
  else if (action === 204) offsets = TEMP_OFFSETS['204'] ?? null;
  if (!offsets) return null;
  const cfg = offsets.sensors[sensorId];
  if (!cfg || cfg.byte >= payload.length) return null;
  const tempValue = at(payload, cfg.byte);
  return {
    state: tempValue,
    stateType: 'temperature',
    bytes: [{ offset: cfg.byte, value: tempValue, isRelevant: true }],
    bitDetails: cfg.name + ': ' + tempValue + '°',
    isAuthoritative: offsets.isAuthoritative,
    flags: [],
    byteOffset: cfg.byte,
    bitOffset: null,
    rawByte: tempValue,
  };
}

function extractBodySettingsState(
  msg: Packet,
  bodyId: number,
  options?: ExtractOptions,
): ExtractionResult | null {
  const action = actionOf(msg);
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  if (bodyId !== 1 && bodyId !== 2) return null;

  let offsetsKey: '30_0' | '168_0' | null = null;
  let isWireless = false;
  if (action === 30 && at(payload, 0) === 0) offsetsKey = '30_0';
  else if (action === 168 && at(payload, 0) === 0) {
    offsetsKey = '168_0';
    isWireless = true;
  } else if (action === 222 && at(payload, 0) === 0) {
    const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
    return {
      state: null,
      stateType: 'request',
      bytes: [{ offset: 0, value: at(payload, 0), isRelevant: true, label: 'type' }],
      bitDetails: 'Request ' + bodyName + ' temp settings (222/0)',
      isAuthoritative: false,
      isCommand: true,
      flags: [{ type: 'info', text: 'REQ' }],
      byteOffset: 0,
      bitOffset: null,
      rawByte: at(payload, 0),
    };
  } else if (action === 1) {
    const ackedAction = at(payload, 0);
    if (ackedAction !== 168) return null;
    const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
    return {
      state: null,
      stateType: 'ack',
      bytes: [{ offset: 0, value: ackedAction, isRelevant: true, label: 'acked' }],
      bitDetails: 'ACK for ' + bodyName + ' settings change',
      isAuthoritative: false,
      flags: [{ type: 'success', text: 'ACK' }],
      byteOffset: 0,
      bitOffset: null,
      rawByte: ackedAction,
    };
  }
  if (!offsetsKey) return null;

  const offsets = BODY_SETTINGS_OFFSETS[offsetsKey];
  const isV3 = !!options?.isV3;
  let bodyOffsets: BodySettingsOffset;
  if (isWireless && isV3 && offsets.v3Pool && offsets.v3Spa) {
    bodyOffsets = bodyId === 1 ? offsets.v3Pool : offsets.v3Spa;
  } else {
    bodyOffsets = bodyId === 1 ? offsets.pool : offsets.spa;
  }
  const maxOffset = Math.max(bodyOffsets.setpoint, bodyOffsets.coolSetpoint, bodyOffsets.heatMode);
  if (maxOffset >= payload.length) return null;

  const setpoint = at(payload, bodyOffsets.setpoint);
  const coolSetpoint = at(payload, bodyOffsets.coolSetpoint);
  const heatModeValue = at(payload, bodyOffsets.heatMode);
  const heatModeName = HEAT_MODES[heatModeValue] ?? 'unknown(' + heatModeValue + ')';
  const relevantBytes: RelevantByte[] = [
    { offset: bodyOffsets.setpoint, value: setpoint, isRelevant: true, label: 'setpt' },
    { offset: bodyOffsets.coolSetpoint, value: coolSetpoint, isRelevant: true, label: 'cool' },
    { offset: bodyOffsets.heatMode, value: heatModeValue, isRelevant: true, label: 'mode' },
  ];
  const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
  const flags: { type: string; text: string }[] = [];
  if (isWireless) {
    flags.push({ type: 'info', text: 'Wireless' });
    if (isV3) flags.push({ type: 'warning', text: 'v3 offset' });
  }
  if (offsets.isAuthoritative) flags.push({ type: 'success', text: '✓ OCP' });
  return {
    state: setpoint,
    stateType: 'bodySettings',
    setpoint,
    coolSetpoint,
    heatMode: heatModeValue,
    heatModeName,
    bytes: relevantBytes,
    bitDetails: bodyName + ': ' + setpoint + '°/' + coolSetpoint + '° ' + heatModeName,
    isAuthoritative: offsets.isAuthoritative,
    flags,
    byteOffset: bodyOffsets.setpoint,
    bitOffset: null,
    rawByte: setpoint,
  };
}

function extractAction184BodyState(msg: Packet, bodyId: number): ExtractionResult | null {
  const payload = msg.payload;
  if (!payload || payload.length < 7) return null;
  const targetHi = at(payload, 4);
  const targetLo = at(payload, 5);
  const targetKey = targetHi + ',' + targetLo;
  const stateValue = at(payload, 6);
  const targetInfo = ACTION_184_TARGETS[targetKey];
  const targetName = targetInfo ? targetInfo.name : 'Unknown';
  const stateLabel = targetInfo ? targetInfo.stateLabel(stateValue) : String(stateValue);
  const isCommand = isCommandPacket(msg);
  const relevantBytes: RelevantByte[] = [
    { offset: 4, value: targetHi, isRelevant: true, label: 'tgtHi' },
    { offset: 5, value: targetLo, isRelevant: true, label: 'tgtLo' },
    { offset: 6, value: stateValue, isRelevant: true, label: 'state' },
  ];
  if (payload.length > 7)
    relevantBytes.push({ offset: 7, value: at(payload, 7), isRelevant: false });
  if (payload.length > 8)
    relevantBytes.push({ offset: 8, value: at(payload, 8), isRelevant: false });
  if (payload.length > 9)
    relevantBytes.push({ offset: 9, value: at(payload, 9), isRelevant: false });

  const bitDetails =
    '<b>' +
    targetName +
    '</b> [' +
    targetHi +
    ',' +
    targetLo +
    ']<br/>State: <span class="bit-highlight">' +
    stateLabel +
    '</span> (byte6=' +
    stateValue +
    ')';

  let isOn: boolean | null = null;
  if (targetKey === '168,237' || targetKey === '108,225') isOn = stateValue === 1;
  else if (targetKey === '212,182') isOn = stateValue !== 255;
  else if (targetKey === '114,145') isOn = bodyId === 1 ? stateValue === 1 : stateValue === 0;

  return {
    state: isOn,
    stateType: 'bodyCommand',
    isCommand,
    bytes: relevantBytes,
    bitDetails,
    isAuthoritative: false,
    flags: [{ type: 'info', text: '184 cmd' }],
    byteOffset: 4,
    bitOffset: null,
    rawByte: stateValue,
  };
}

function extractAction1AckState(msg: Packet): ExtractionResult | null {
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  const ackedAction = at(payload, 0);
  return {
    state: null,
    stateType: 'ack',
    bytes: [{ offset: 0, value: ackedAction, isRelevant: true, label: 'acked' }],
    bitDetails: 'ACK for Action ' + ackedAction,
    isAuthoritative: false,
    flags: [{ type: 'success', text: 'ACK' }],
    byteOffset: 0,
    bitOffset: null,
    rawByte: ackedAction,
  };
}

function extractBodyState(msg: Packet, bodyId: number): ExtractionResult | null {
  if (bodyId !== 1 && bodyId !== 2) return null;
  const action = actionOf(msg);
  const payload = msg.payload;
  if (action === 184 && payload && payload.length >= 7) {
    return extractAction184BodyState(msg, bodyId);
  }
  if (action === 1 && payload && payload.length > 0 && at(payload, 0) === 184) {
    return extractAction1AckState(msg);
  }
  // Spa = circuit 1, Pool = circuit 6.
  const circuitId = bodyId === 2 ? 1 : 6;
  const circ = extractCircuitState(msg, circuitId);
  if (!circ) return null;
  const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
  const flags = (circ.flags || []).slice();
  flags.push({ type: 'info', text: 'Body' });
  const stateLabel = bodyName + ' = ' + (circ.state ? 'ON' : 'OFF');
  const bitDetails = stateLabel + (circ.bitDetails ? '<br/>' + circ.bitDetails : '');
  return {
    state: circ.state,
    stateType: 'bodyState',
    bytes: circ.bytes,
    bitDetails,
    isAuthoritative: circ.isAuthoritative,
    flags,
    byteOffset: circ.byteOffset,
    bitOffset: circ.bitOffset,
    rawByte: circ.rawByte,
  };
}

function extractHeatModeAck(msg: Packet, bodyId: number): ExtractionResult | null {
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  const ackedAction = at(payload, 0);
  if (ackedAction !== 168) return null;
  const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
  return {
    state: null,
    stateType: 'ack',
    bytes: [{ offset: 0, value: ackedAction, isRelevant: true, label: 'acked' }],
    bitDetails: 'ACK for ' + bodyName + ' settings change',
    isAuthoritative: false,
    flags: [{ type: 'success', text: 'ACK' }],
    byteOffset: 0,
    bitOffset: null,
    rawByte: ackedAction,
  };
}

function extractHeatModeRequest(msg: Packet, bodyId: number): ExtractionResult | null {
  const payload = msg.payload;
  const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
  return {
    state: null,
    stateType: 'request',
    bytes: [{ offset: 0, value: at(payload, 0), isRelevant: true, label: 'type' }],
    bitDetails: 'Request ' + bodyName + ' temp settings (222/0)',
    isAuthoritative: false,
    isCommand: true,
    flags: [{ type: 'info', text: 'REQ' }],
    byteOffset: 0,
    bitOffset: null,
    rawByte: at(payload, 0),
  };
}

function extractHeatModeState(
  msg: Packet,
  bodyId: number,
  options?: ExtractOptions,
): ExtractionResult | null {
  const action = actionOf(msg);
  const payload = msg.payload;
  if (!payload || payload.length === 0) return null;
  if (bodyId !== 1 && bodyId !== 2) return null;

  let offsetsKey: '30_0' | '168_0' | null = null;
  let isWireless = false;
  if (action === 30 && at(payload, 0) === 0) offsetsKey = '30_0';
  else if (action === 168 && at(payload, 0) === 0) {
    offsetsKey = '168_0';
    isWireless = true;
  } else if (action === 222 && at(payload, 0) === 0) return extractHeatModeRequest(msg, bodyId);
  else if (action === 1) return extractHeatModeAck(msg, bodyId);
  if (!offsetsKey) return null;

  const offsets = BODY_SETTINGS_OFFSETS[offsetsKey];
  const isV3 = !!options?.isV3;
  let bodyOffsets: BodySettingsOffset;
  if (isWireless && isV3 && offsets.v3Pool && offsets.v3Spa) {
    bodyOffsets = bodyId === 1 ? offsets.v3Pool : offsets.v3Spa;
  } else {
    bodyOffsets = bodyId === 1 ? offsets.pool : offsets.spa;
  }
  if (bodyOffsets.heatMode >= payload.length) return null;
  const heatModeValue = at(payload, bodyOffsets.heatMode);
  const heatModeName = HEAT_MODES[heatModeValue] ?? 'unknown(' + heatModeValue + ')';
  const setpoint = bodyOffsets.setpoint < payload.length ? at(payload, bodyOffsets.setpoint) : null;
  const relevantBytes: RelevantByte[] = [
    { offset: bodyOffsets.heatMode, value: heatModeValue, isRelevant: true, label: 'mode' },
  ];
  if (setpoint !== null) {
    relevantBytes.unshift({
      offset: bodyOffsets.setpoint,
      value: setpoint,
      isRelevant: false,
      label: 'setpt',
    });
  }
  const bodyName = bodyId === 1 ? 'Pool' : 'Spa';
  let bitDetails =
    '<b>' +
    bodyName +
    ' Heat Mode</b>: <span class="state-value">' +
    heatModeName +
    '</span> (' +
    heatModeValue +
    ')';
  if (setpoint !== null) bitDetails += '<br/>Setpoint: ' + setpoint + '°';
  const isCommand = isCommandPacket(msg);
  const flags: { type: string; text: string }[] = [];
  if (isWireless) {
    flags.push({ type: 'info', text: 'Wireless' });
    if (isV3) flags.push({ type: 'warning', text: 'v3 offset' });
  }
  if (offsets.isAuthoritative) flags.push({ type: 'success', text: '✓ OCP' });
  if (isCommand) flags.push({ type: 'info', text: 'cmd' });
  return {
    state: heatModeValue,
    stateType: 'heatMode',
    heatMode: heatModeValue,
    heatModeName,
    setpoint,
    isCommand,
    bytes: relevantBytes,
    bitDetails,
    isAuthoritative: offsets.isAuthoritative,
    flags,
    byteOffset: bodyOffsets.heatMode,
    bitOffset: null,
    rawByte: heatModeValue,
  };
}

// ──────────────────────────────────────────────────────────────────────
// Public API
// ──────────────────────────────────────────────────────────────────────
export function extractEntityState(
  msg: Packet,
  entityType: EntityType,
  entityId: number,
  options?: ExtractOptions,
): ExtractionResult | null {
  switch (entityType) {
    case 'features':
      return extractFeatureState(msg, entityId);
    case 'circuits':
      return extractCircuitState(msg, entityId);
    case 'temps':
      return extractTempState(msg, entityId);
    case 'bodySettings':
      return extractBodySettingsState(msg, entityId, options);
    case 'bodyState':
      return extractBodyState(msg, entityId);
    case 'heatModes':
      return extractHeatModeState(msg, entityId, options);
    default:
      return null;
  }
}

export interface ParsedFlow {
  packets: Packet[];
}

// Convenience entry: take a log file (string or bytes) and return the
// parsed packet array. Mirrors the rendering side input contract.
export function parseEntityFlow(input: string | Uint8Array | ArrayBuffer): ParsedFlow {
  return { packets: parsePacketLog(input) };
}
