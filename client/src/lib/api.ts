/// <reference types="vite/client" />
import {
  BodySchema,
  CircuitSchema,
  ControllerSchema,
  type Body,
  type Circuit,
  type Controller,
} from './schemas';

// Vite's dev server runs on a different port from the dashpanel server, so
// fall back to absolute URLs in dev. Production serves the SPA from the same
// origin as the API.
const BASE = import.meta.env.DEV ? 'http://localhost:5150' : '';

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

async function putJson(url: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${BASE}${url}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

async function deleteJson(url: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${BASE}${url}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

// /state/all returns the full state tree. Older builds return the controller
// fields at the root; newer ones nest them under `controller`. Accept both.
export async function fetchController(): Promise<Controller> {
  const data = (await getJson('/state/all')) as { controller?: unknown };
  return ControllerSchema.parse(data.controller ?? data);
}

// Circuits, features, circuit groups, and light groups all flow through the
// same setState endpoint — see scripts/circuits.js where one URL handles
// data-circuitid, data-featureid, and data-groupid alike.
export async function setCircuitState(id: number, state: 0 | 1): Promise<Circuit> {
  const data = await putJson('/state/circuit/setState', { id, state });
  return CircuitSchema.parse(data);
}

export async function setFeatureState(id: number, state: 0 | 1): Promise<Circuit> {
  const data = await putJson('/state/circuit/setState', { id, state });
  return CircuitSchema.parse(data);
}

export async function setCircuitGroupState(id: number, state: 0 | 1): Promise<Circuit> {
  const data = await putJson('/state/circuit/setState', { id, state });
  return CircuitSchema.parse(data);
}

export async function setLightGroupState(id: number, state: 0 | 1): Promise<Circuit> {
  const data = await putJson('/state/circuit/setState', { id, state });
  return CircuitSchema.parse(data);
}

// Body setpoint and heat mode use distinct endpoints in nodejs-poolController.
// Legacy script reference: scripts/bodies.js#putHeatMode and #putSetpoint.
export async function setBodyHeatMode(id: number, mode: number): Promise<Body> {
  const data = await putJson('/state/body/heatMode', { id, mode });
  return BodySchema.parse(data);
}

export async function setBodySetpoint(id: number, heatSetpoint: number): Promise<Body> {
  const data = await putJson('/state/body/setPoint', { id, heatSetpoint });
  return BodySchema.parse(data);
}

// Light theme/color set. scripts/circuits.js uses state/circuit/setTheme for
// per-circuit lights and state/light/setColor for IntelliBrite groups.
export async function setLightTheme(id: number, theme: number): Promise<Circuit> {
  const data = await putJson('/state/circuit/setTheme', { id, theme });
  return CircuitSchema.parse(data);
}

// Cancels active system delays (valve, heater startup, cleaner, etc).
// Returns the updated delays payload; we don't parse it strictly because the
// canonical socket broadcast will reconcile the cache afterward.
export async function cancelDelays(): Promise<unknown> {
  return putJson('/state/cancelDelay', {});
}

// Config endpoints used by the M5a config panels. Each /config/options/<thing>
// route returns a fat envelope containing both the editable items and the
// pickable enum lists (countries, time zones, schedule types, etc) so the UI
// can render dropdowns without separate calls. The `unknown` typing is on
// purpose — schemas vary per controller and field-level typing happens inside
// each panel's Zod schema.
export async function fetchGeneralOptions(): Promise<unknown> {
  return getJson('/config/options/general');
}

export async function putGeneralConfig(values: unknown): Promise<unknown> {
  return putJson('/config/general', values);
}

export async function fetchBodyOptions(): Promise<unknown> {
  return getJson('/config/options/bodies');
}

export async function putBodyConfig(values: unknown): Promise<unknown> {
  return putJson('/config/body', values);
}

export async function fetchHeaterOptions(): Promise<unknown> {
  return getJson('/config/options/heaters');
}

export async function putHeaterConfig(values: unknown): Promise<unknown> {
  return putJson('/config/heater', values);
}

export async function deleteHeaterConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/heater', values);
}

export async function fetchValveOptions(): Promise<unknown> {
  return getJson('/config/options/valves');
}

export async function putValveConfig(values: unknown): Promise<unknown> {
  return putJson('/config/valve', values);
}

export async function deleteValveConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/valve', values);
}

export async function fetchScheduleOptions(): Promise<unknown> {
  return getJson('/config/options/schedules');
}

export async function putScheduleConfig(values: unknown): Promise<unknown> {
  return putJson('/config/schedule', values);
}

export async function deleteScheduleConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/schedule', values);
}

// Chemistry config — chlorinators, IntelliChem/REM controllers, and chem
// dosers each have their own /config/options/<thing> endpoints (see
// scripts/config/chemistry.js). They share a single Chemistry tab in the
// React UI but live in separate sub-tabs because the legacy widgets/payload
// shapes diverge sharply per sub-system.
export async function fetchChlorinatorOptions(): Promise<unknown> {
  return getJson('/config/options/chlorinators');
}

export async function putChlorinatorConfig(values: unknown): Promise<unknown> {
  return putJson('/config/chlorinator', values);
}

export async function deleteChlorinatorConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/chlorinator', values);
}

export async function fetchChemControllerOptions(): Promise<unknown> {
  return getJson('/config/options/chemControllers');
}

export async function putChemControllerConfig(values: unknown): Promise<unknown> {
  return putJson('/config/chemController', values);
}

export async function deleteChemControllerConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/chemController', values);
}

export async function fetchChemDoserOptions(): Promise<unknown> {
  return getJson('/config/options/chemDosers');
}

export async function putChemDoserConfig(values: unknown): Promise<unknown> {
  return putJson('/config/chemDoser', values);
}

export async function deleteChemDoserConfig(values: unknown): Promise<unknown> {
  return deleteJson('/config/chemDoser', values);
}

// Controller hardware config — panel/model selection, expansion modules,
// RS485 ports, REM/IF interfaces, and Anslq25 mock controller. The legacy
// scripts/config/controller.js is 88KB of jQuery widgets; we split it into
// React sub-tabs and only the most-trafficked editor (controllerType) is
// fully wired in M5b.2. The other fetchers ship as stubs so the placeholder
// sub-tabs can be replaced without touching surrounding plumbing.
export async function fetchControllerTypeOptions(): Promise<unknown> {
  return getJson('/config/options/controllerType');
}

export async function putControllerType(values: unknown): Promise<unknown> {
  return putJson('/config/controllerType', values);
}

export async function fetchRS485Options(): Promise<unknown> {
  return getJson('/config/options/rs485');
}

export async function fetchAppInterfaces(): Promise<unknown> {
  return getJson('/app/options/interfaces');
}

export async function fetchVirtualEquipmentOptions(): Promise<unknown> {
  return getJson('/config/virtualEquipment');
}

// Circuits config — covers aux circuits and circuit groups. The legacy
// scripts/config/circuits.js is 54KB of jQuery and bundles five separate
// concerns (circuits, features, circuit groups, light groups, custom names).
// The React port lands as a phased effort: M5b.3 ships circuits + circuit
// groups so users can name/edit them and manage group composition; the
// remaining sub-tabs continue to live on the legacy page until a follow-up
// milestone takes them on.
export async function fetchCircuitOptions(): Promise<unknown> {
  return getJson('/config/options/circuits');
}

export async function putCircuit(values: unknown): Promise<unknown> {
  return putJson('/config/circuit', values);
}

export async function deleteCircuit(values: unknown): Promise<unknown> {
  return deleteJson('/config/circuit', values);
}

export async function fetchCircuitGroupOptions(): Promise<unknown> {
  return getJson('/config/options/circuitGroups');
}

export async function putCircuitGroup(values: unknown): Promise<unknown> {
  return putJson('/config/circuitGroup', values);
}

export async function deleteCircuitGroup(values: unknown): Promise<unknown> {
  return deleteJson('/config/circuitGroup', values);
}

// Pumps config — closes M5b. Pumps come in many flavors (VS / VSF / VF /
// dual-speed / single-speed / relay-only / dose) and the legacy widget at
// scripts/config/pumps.js drives every field off `pumpType` metadata
// (hasAddress, hasBody, maxCircuits, maxRelays, minSpeed, etc). The React
// port lands a real form for variable-speed pumps and falls back to a
// schema-aware shell for less common types — callers can still rename and
// reassign body/address there, but RPM tables and relay routing stay on the
// legacy page until a follow-up milestone takes them on.
export async function fetchPumpOptions(): Promise<unknown> {
  return getJson('/config/options/pumps');
}

export async function putPump(values: unknown): Promise<unknown> {
  return putJson('/config/pump', values);
}

export async function deletePump(values: unknown): Promise<unknown> {
  return deleteJson('/config/pump', values);
}
