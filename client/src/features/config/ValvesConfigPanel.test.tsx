import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ValvesConfigPanel } from './ValvesConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn();
const putMock = vi.fn();
const deleteMock = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchValveOptions: () => fetchMock(),
  putValveConfig: (v: unknown) => putMock(v),
  deleteValveConfig: (v: unknown) => deleteMock(v),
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

describe('ValvesConfigPanel', () => {
  it('renders one editor per valve and saves the form', async () => {
    fetchMock.mockResolvedValue({
      valves: [{ id: 1, name: 'Solar', type: 0, circuit: 1 }],
      valveTypes: [{ val: 0, name: 'standard', desc: 'Standard' }],
      circuits: [{ id: 1, name: 'Pool' }],
    });
    putMock.mockResolvedValue({});

    wrap(<ValvesConfigPanel />);
    await waitFor(() => expect(screen.getByDisplayValue('Solar')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Valve/i }));
    await waitFor(() => expect(putMock).toHaveBeenCalled());
  });
});
