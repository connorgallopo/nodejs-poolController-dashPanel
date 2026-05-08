import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { fetchController, setCircuitState } from './api';
import payloadsRaw from '../../../tests/fixtures/socketEvents/payloads.json';

type JsonValue = string | number | boolean | null | { [k: string]: JsonValue } | JsonValue[];
const payloads = payloadsRaw as Record<string, JsonValue>;

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('fetchController', () => {
  it('parses the controller payload nested under {controller}', async () => {
    server.use(
      http.get('http://localhost:5150/state/all', () =>
        HttpResponse.json({ controller: payloads.controller }),
      ),
    );

    const result = await fetchController();
    expect(result.name).toBe('njsPC');
    expect(result.controllerType).toBe('intellicenter');
  });

  it('falls back to the root object when controller key is absent', async () => {
    server.use(
      http.get('http://localhost:5150/state/all', () => HttpResponse.json(payloads.controller)),
    );

    const result = await fetchController();
    expect(result.model).toBe('i10PS');
  });

  it('throws on non-2xx responses', async () => {
    server.use(
      http.get('http://localhost:5150/state/all', () =>
        HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );

    await expect(fetchController()).rejects.toThrow(/500/);
  });
});

describe('setCircuitState', () => {
  it('sends id+state and parses the returned circuit', async () => {
    let captured: { id?: number; state?: number } | null = null;
    server.use(
      http.put('http://localhost:5150/state/circuit/setState', async ({ request }) => {
        captured = (await request.json()) as { id: number; state: number };
        return HttpResponse.json(payloads.circuit);
      }),
    );

    const result = await setCircuitState(6, 1);
    expect(captured).toEqual({ id: 6, state: 1 });
    expect(result.id).toBe(6);
    expect(result.isOn).toBe(true);
  });
});
