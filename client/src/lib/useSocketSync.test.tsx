import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import { useSocketSync } from './useSocketSync';
import { mockSocket, type MockSocket } from '../test/mockSocket';
import { register, reset } from './inFlightMutations';
import payloadsRaw from '../../../tests/fixtures/socketEvents/payloads.json';
import type { QueryKey } from '@tanstack/react-query';

const payloads = payloadsRaw as Record<string, unknown>;

interface Setup {
  qc: QueryClient;
  mock: MockSocket;
  unmount: () => void;
}

function setup(): Setup {
  reset();
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const mock = mockSocket();
  const { unmount } = renderHook(() => useSocketSync(mock as unknown as Socket, qc));
  return { qc, mock, unmount };
}

beforeEach(() => {
  reset();
});

// Singletons that fully replace whatever's in the cache.
const replaceCases: Array<[event: string, key: QueryKey]> = [
  ['controller', ['controller']],
  ['equipment', ['equipment']],
  ['delays', ['system', 'delays']],
  ['panelMode', ['system', 'panelMode']],
  ['temps', ['temperatures']],
  ['intellibrite', ['lights', 'intellibrite']],
  ['virtualEquipment', ['virtualEquipment']],
  ['screenlogicStats', ['screenlogicStats']],
];

// Collections: payload appears in the cache list, looked up by id.
const upsertCases: Array<[event: string, key: QueryKey]> = [
  ['body', ['bodies']],
  ['circuit', ['circuits']],
  ['feature', ['features']],
  ['circuitGroup', ['circuitGroups']],
  ['lightGroup', ['lights', 'groups']],
  ['pump', ['pumps']],
  ['pumpExt', ['pumps']],
  ['valve', ['valves']],
  ['heater', ['heaters']],
  ['schedule', ['schedules']],
  ['filter', ['filters']],
  ['virtualCircuit', ['virtualCircuits']],
];

describe('useSocketSync — replace events', () => {
  it.each(replaceCases)('writes %s payload to cache', (event, key) => {
    const { qc, mock, unmount } = setup();
    const payload = payloads[event];
    expect(payload).toBeDefined();

    act(() => mock.emitFromServer(event, payload));

    expect(qc.getQueryData(key)).toBeDefined();
    unmount();
  });
});

describe('useSocketSync — upsert collections', () => {
  it.each(upsertCases)('upserts %s by id', (event, key) => {
    const { qc, mock, unmount } = setup();
    const payload = payloads[event] as { id: number };
    expect(payload).toBeDefined();

    act(() => mock.emitFromServer(event, payload));

    const list = qc.getQueryData<Array<{ id: number }>>(key);
    expect(list).toBeDefined();
    expect(list?.find((x) => x.id === payload.id)).toBeDefined();

    // Second emission with same id should merge in place, not duplicate.
    act(() => mock.emitFromServer(event, payload));
    const list2 = qc.getQueryData<Array<{ id: number }>>(key);
    expect(list2?.filter((x) => x.id === payload.id).length).toBe(1);
    unmount();
  });
});

describe('useSocketSync — chemistry singletons keyed by id', () => {
  it('writes chlorinator under [chemistry, chlorinator, id]', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('chlorinator', payloads.chlorinator));
    expect(qc.getQueryData(['chemistry', 'chlorinator', 1])).toBeDefined();
    unmount();
  });

  it('writes chemController under [chemistry, controller, id]', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('chemController', payloads.chemController));
    expect(qc.getQueryData(['chemistry', 'controller', 1])).toBeDefined();
    unmount();
  });

  it('writes chemDoser under [chemistry, doser, id]', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('chemDoser', payloads.chemDoser));
    expect(qc.getQueryData(['chemistry', 'doser', 1])).toBeDefined();
    unmount();
  });
});

describe('useSocketSync — append history', () => {
  it('appends chemicalDose entries under doseHistory/id', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('chemicalDose', payloads.chemicalDose));
    act(() => mock.emitFromServer('chemicalDose', payloads.chemicalDose));
    const list = qc.getQueryData<unknown[]>(['chemistry', 'doseHistory', 1]);
    expect(list?.length).toBe(2);
    unmount();
  });

  it('appends equipmentMessage entries under [equipment, messages]', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('equipmentMessage', payloads.equipmentMessage));
    const list = qc.getQueryData<unknown[]>(['equipment', 'messages']);
    expect(list?.length).toBe(1);
    unmount();
  });

  it('appends logMessage entries under [messages, log]', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('logMessage', payloads.logMessage));
    const list = qc.getQueryData<unknown[]>(['messages', 'log']);
    expect(list?.length).toBe(1);
    unmount();
  });
});

describe('useSocketSync — sysmessages and rs485Stats', () => {
  it('replaces equipment.messages with the full sysmessages array', () => {
    const { qc, mock, unmount } = setup();
    const sample = (payloads.sysmessages as { _example?: unknown })._example;
    act(() => mock.emitFromServer('sysmessages', sample));
    expect(qc.getQueryData<unknown[]>(['equipment', 'messages'])?.length).toBe(1);
    unmount();
  });

  it('writes rs485Stats keyed by portId', () => {
    const { qc, mock, unmount } = setup();
    act(() => mock.emitFromServer('rs485Stats', payloads.rs485Stats));
    expect(qc.getQueryData(['messages', 'rs485Stats', 0])).toBeDefined();
    unmount();
  });
});

describe('useSocketSync — gating during in-flight mutations', () => {
  it('queues circuit broadcasts when circuit:id mutation is in flight', () => {
    const { qc, mock, unmount } = setup();
    register('circuit:6', 'm1');

    act(() => mock.emitFromServer('circuit', payloads.circuit));
    // Cache should NOT have been updated — broadcast was queued.
    expect(qc.getQueryData(['circuits'])).toBeUndefined();
    unmount();
  });
});

describe('useSocketSync — config and connect', () => {
  it('config triggers query invalidation', () => {
    const { qc, mock, unmount } = setup();
    qc.setQueryData(['controller'], { name: 'x' });
    const stateBefore = qc.getQueryState(['controller']);
    expect(stateBefore?.isInvalidated).toBe(false);

    act(() => mock.emitFromServer('config', { lastUpdated: 'now' }));

    const stateAfter = qc.getQueryState(['controller']);
    expect(stateAfter?.isInvalidated).toBe(true);
    unmount();
  });

  it('connect invalidates everything', () => {
    const { qc, mock, unmount } = setup();
    qc.setQueryData(['controller'], { name: 'x' });
    expect(qc.getQueryState(['controller'])?.isInvalidated).toBe(false);

    act(() => mock.triggerConnect());

    expect(qc.getQueryState(['controller'])?.isInvalidated).toBe(true);
    unmount();
  });
});

describe('useSocketSync — cleanup', () => {
  it('removes handlers on unmount so emissions become no-ops', () => {
    const { qc, mock, unmount } = setup();
    unmount();
    act(() => mock.emitFromServer('controller', payloads.controller));
    expect(qc.getQueryData(['controller'])).toBeUndefined();
  });
});
