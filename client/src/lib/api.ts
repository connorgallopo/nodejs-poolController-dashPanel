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
