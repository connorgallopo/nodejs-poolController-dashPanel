import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach, vi } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse, delay } from 'msw';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useCircuitMutation } from './mutations';
import { useSocketSync } from './useSocketSync';
import { mockSocket, type MockSocket } from '../test/mockSocket';
import { reset } from './inFlightMutations';
import type { Socket } from 'socket.io-client';
import type { Circuit } from './schemas';

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}));
import { toast } from 'sonner';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  reset();
  (toast.error as ReturnType<typeof vi.fn>).mockReset();
});

interface Harness {
  qc: QueryClient;
  mock: MockSocket;
  wrapper: ({ children }: { children: ReactNode }) => ReactNode;
}

function harness(): Harness {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const mock = mockSocket();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, mock, wrapper };
}

describe('useCircuitMutation — optimistic + broadcast confirms', () => {
  it('flips cache immediately, queues mid-flight broadcast, and reconciles on settle', async () => {
    const { qc, mock, wrapper } = harness();

    // Seed the cache with circuit 6 in OFF state.
    qc.setQueryData<Circuit[]>(['circuits'], [{ id: 6, isOn: false }]);

    // Mount the syncer so we can verify it gates on the in-flight key.
    renderHook(() => useSocketSync(mock as unknown as Socket, qc), { wrapper });

    server.use(
      http.put('http://localhost:5150/state/circuit/setState', async () => {
        // Hold the response so we can fire the mid-flight broadcast first.
        await delay(50);
        return HttpResponse.json({ id: 6, isOn: true });
      }),
    );

    const { result } = renderHook(() => useCircuitMutation(), { wrapper });

    act(() => {
      result.current.mutate({ id: 6, isOn: true });
    });

    // Optimistic patch should be visible immediately on the next tick.
    await waitFor(() => {
      const list = qc.getQueryData<Circuit[]>(['circuits']);
      expect(list?.find((c) => c.id === 6)?.isOn).toBe(true);
    });

    // Capture the optimistic value for the post-broadcast comparison.
    const optimistic = qc.getQueryData<Circuit[]>(['circuits']);

    // Fire a server broadcast mid-flight. Should be queued, not applied.
    act(() => {
      mock.emitFromServer('circuit', { id: 6, isOn: true });
    });

    expect(qc.getQueryData(['circuits'])).toBe(optimistic);

    // Wait for REST to settle.
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // After settle, the queued broadcast drains; final state stays ON.
    const finalList = qc.getQueryData<Circuit[]>(['circuits']);
    expect(finalList?.find((c) => c.id === 6)?.isOn).toBe(true);
  });
});

describe('useCircuitMutation — rollback on REST failure', () => {
  it('restores the snapshot and shows an error toast', async () => {
    const { qc, mock, wrapper } = harness();
    qc.setQueryData<Circuit[]>(['circuits'], [{ id: 6, isOn: false }]);
    renderHook(() => useSocketSync(mock as unknown as Socket, qc), { wrapper });

    server.use(
      http.put('http://localhost:5150/state/circuit/setState', () =>
        HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useCircuitMutation(), { wrapper });

    act(() => {
      result.current.mutate({ id: 6, isOn: true });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    const list = qc.getQueryData<Circuit[]>(['circuits']);
    expect(list?.find((c) => c.id === 6)?.isOn).toBe(false);
    expect(toast.error).toHaveBeenCalledOnce();
  });
});
