# Entity Flow parser entry — capture strategy for M2 Task 2.10

## Strategy

**Strategy A — invoke parser API directly via a small Node-based driver.**

The Entity Flow widget is built around a clean pure-function mapper (`scripts/messages/entityFlow/intellicenterMappings.js`). All parsing and entity extraction is decoupled from DOM rendering. The widget's `refresh()` method is the rendering side; everything upstream of it is callable in isolation. Strategy B (Playwright + temporary instrumentation) would work but adds ~50 dependencies and an extra browser process where none is needed.

## Entry points

### 1. ZIP / packet-log parsing — `_parsePacketLog()`

`scripts/messages/entityFlow/entityFlow.widget.js:843` — `_parsePacketLog(logContent: string): Packet[]`.

Pure-function: takes the contents of `*.log` (newline-delimited JSON) from a replay ZIP and returns an array of normalized packet objects. No DOM, no widget-state side effects. Each line in the log file has shape:

```json
{ "port": 0, "id": 12345, "valid": true, "dir": "in", "proto": "broadcast", "for": null, "pkt": [padding[], preamble[], header[], payload[], term[]], "ts": "2026-05-08T..." }
```

The function returns:

```js
{
  isValid: bool,
  _id: number,
  portId: number,
  responseFor: any,
  protocol: string,
  direction: 'in' | 'out',
  padding: number[],
  preamble: number[],
  header: number[],
  payload: number[],
  term: number[],
  timestamp: string  // ISO
}
```

The function is a verbatim pass-through of the log entry into the Message List schema.

### 2. Entity extraction — `IntelliCenterEntityMapper.extractEntityState()`

`scripts/messages/entityFlow/intellicenterMappings.js:213` — `extractEntityState(msg, entityType, entityId, options): ExtractionResult | null`.

Pure-function dispatch by entity type. Internally calls one of: `extractFeatureState`, `extractCircuitState`, `extractTempState`, `extractBodySettingsState`, `extractBodyState`, `extractHeatModeState`. Each branch returns a result of shape:

```js
{
  state: bool | number | null,
  stateType: 'boolean' | 'temperature' | 'bodySettings' | 'bodyState' | 'heatMode',
  bytes: number[] | null,            // "Relevant Bytes" column source
  bitDetails: string | null,          // HTML tooltip content
  isAuthoritative: bool,
  isCommand: bool,                    // true = request/desired (→ON / →OFF)
  flags: Array<{type: string, text: string}>,
  // Optional, by entity type:
  setpoint: number | null,
  coolSetpoint: number | null,
  heatMode: number | null,
  heatModeName: string | null
}
```

This is the **canonical extraction primitive**. The driver loops over `_parsePacketLog()`'s output and calls this once per packet to build the entity timeline.

### 3. Widget composition (for parity oracle) — `_findRelevantPackets()`

`scripts/messages/entityFlow/entityFlow.widget.js:1936` — composes mapper output with filter/range logic and returns the array the table renders from. Has three coupling points to the widget instance that the driver must satisfy:

- `o.messages` — the parsed packet array (from `_parsePacketLog()`).
- `o.selectedEntityType`, `o.selectedEntityId` — caller-controlled.
- `o.rangeStart`, `o.rangeEnd` — set to 0 / 1 to disable range filtering for fixture capture.
- `self._isV3()` — version check that reads `poolConfig.json`. The driver can stub this from the replay's `poolConfig.json`.
- `msgList.isMessageFiltered` — message-list filter. The driver passes `null`, mirroring the "all packets" mode.

The output array (the parity oracle target) has shape per item:

```js
{
  index: number,             // index into o.messages
  rangeIndex: number,        // index into the filtered range
  message: Packet,           // the original packet
  extractedState: bool | number | null,
  stateType: 'boolean' | 'temperature' | 'bodySettings' | 'bodyState',
  isCommand: bool,
  heatModeName: string | null,
  setpoint: number | null,
  coolSetpoint: number | null,
  heatMode: number | null,
  relevantBytes: number[] | null,
  bitDetails: string | null,
  isAuthoritative: bool,
  flags: Array<{type, text}>,
  hasEntityData: bool,
  isConfiguredFlowPacket: bool
}
```

This is what M2's React Entity Flow component must produce identically to claim parity.

## Recommended driver shape (for M2 Task 2.10)

A short Node script (~40 lines) that:

1. Reads a fixture ZIP via `jszip` (already an indirect dep via the existing widget).
2. Extracts `poolConfig.json`, `poolState.json`, and the packet `*.log`.
3. Re-implements `_parsePacketLog()` (it's ~50 lines, no jQuery dependency) OR lifts it via `vm.runInThisContext()` after stripping the `(function(window) {...})(window)` IIFE wrapper from `intellicenterMappings.js`.
4. Loops every packet and every entity type/id combo and calls `extractEntityState`.
5. Writes a JSON snapshot per fixture under `tests/fixtures/entityFlow/snapshots/` keyed by `<fixture-name>.<entityType>.<entityId>.json`.

The mapper file is plain ES5 with one global side effect (`window.IntelliCenterEntityMapper = ...`). The driver provides a `window = {}` shim, sources the file, and reads `window.IntelliCenterEntityMapper`. Confirmed: no DOM dependencies inside the mapper; one `msgManager` reference at line 264 is guarded by `typeof !== 'undefined'` and falls back to inline header[4] read.

## Top-level data structure shape (the parity oracle)

The widget builds, per `(entityType, entityId)` selection:

- `relevantPackets` — the array described under `_findRelevantPackets()` above. Captured per-fixture per-selection.
- `flowTimelineModel` (mode='flow' only) — `{ spans: { configSweep[], configItem[], setCircuit[], bodyControl[] }, ticks: { broadcast2[], broadcast204[] } }` from `_computeFlowTimelineModel()` at line 1339. Each span has `{ startIdx, endIdx, label, notes[] }`.
- `stateTimelineSegments` (entity mode only) — derived from `_buildStateTimeline()` at line 2038. Pure function over `relevantPackets` once captured: `{ state: bool|null, start: idx, end: idx }[]`. The driver doesn't need to capture this; M2 can recompute it from `relevantPackets` deterministically.

## Risks and caveats

- **Mapper is plain ES5 with `window` global side-effect.** The driver shim is trivial (`global.window = {}; require(...path...); const m = global.window.IntelliCenterEntityMapper;`) but worth noting — the file is not a CommonJS / ESM module today.
- **`_isV3()` reads from poolConfig.** Replay ZIPs that include `poolConfig.json` are required for accurate v3.004+ extraction. Strategy A's driver must thread this through.
- **`extractAction184BodyState` may rely on prior packet context.** Spot-check during M2: confirm extraction of `body` entity type doesn't carry hidden state across packets. Initial read suggests it's pure per-packet.
- **No existing test corpus.** M2 Task 2.10 needs a small library of replay ZIPs covering: normal Action 2 broadcast cycle, Action 30/15 config response, Action 168/15 outbound, Action 184 body control. These are not in the repo yet — sourced from manual capture or the upstream njsPC sample data.
- **`msgList.isMessageFiltered` integration is widget-specific.** When the user has filters on in Message List, Entity Flow respects them. For fixture capture, set this to "no filter" (`isMessageFiltered = () => false` or null msgList), which is the default unfiltered behavior anyway.
- **Action 2 circuit offset gotcha** — see `AGENTS.md`: "Action 2 circuit offset is 2, not 3." Keep the parity test sharp on this case, since it's a known prior bug the mapper now correctly handles.

## Bottom line

Strategy A. The mapper is already a parser API. M2 Task 2.10 writes a Node driver, threads packet log + (entityType, entityId) tuples through `extractEntityState`, snapshots the output as JSON per fixture under `tests/fixtures/entityFlow/snapshots/`, and the React port is held to bit-exact parity against those snapshots.
