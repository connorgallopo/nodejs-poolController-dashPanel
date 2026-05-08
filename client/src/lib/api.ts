/// <reference types="vite/client" />
import { CircuitSchema, ControllerSchema, type Circuit, type Controller } from './schemas';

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

export async function setCircuitState(id: number, state: 0 | 1): Promise<Circuit> {
  const data = await putJson('/state/circuit/setState', { id, state });
  return CircuitSchema.parse(data);
}
