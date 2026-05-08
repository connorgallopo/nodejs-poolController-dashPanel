import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HeatersConfigPanel } from './HeatersConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn();
const putMock = vi.fn();
const deleteMock = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchHeaterOptions: () => fetchMock(),
  putHeaterConfig: (v: unknown) => putMock(v),
  deleteHeaterConfig: (v: unknown) => deleteMock(v),
}));

beforeEach(() => {
  fetchMock.mockReset();
  putMock.mockReset();
  deleteMock.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('HeatersConfigPanel', () => {
  it('renders an editor per heater and saves selections', async () => {
    fetchMock.mockResolvedValue({
      heaters: [{ id: 1, name: 'Gas', type: 1, body: 1 }],
      heaterTypes: [{ val: 1, name: 'gas', desc: 'Gas Heater' }],
      bodies: [{ val: 1, name: 'pool', desc: 'Pool' }],
    });
    putMock.mockResolvedValue({});

    wrap(<HeatersConfigPanel />);
    await waitFor(() => expect(screen.getByDisplayValue('Gas')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Heater/i }));
    await waitFor(() => expect(putMock).toHaveBeenCalled());
    expect((putMock.mock.calls[0]?.[0] as { id: number }).id).toBe(1);
  });
});
