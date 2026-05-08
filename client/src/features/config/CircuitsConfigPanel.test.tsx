import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CircuitsConfigPanel } from './CircuitsConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchCircuitsMock = vi.fn();
const putCircuitMock = vi.fn();
const deleteCircuitMock = vi.fn();
const fetchGroupsMock = vi.fn();
const putGroupMock = vi.fn();
const deleteGroupMock = vi.fn();

vi.mock('@/lib/api', () => ({
  fetchCircuitOptions: () => fetchCircuitsMock(),
  putCircuit: (v: unknown) => putCircuitMock(v),
  deleteCircuit: (v: unknown) => deleteCircuitMock(v),
  fetchCircuitGroupOptions: () => fetchGroupsMock(),
  putCircuitGroup: (v: unknown) => putGroupMock(v),
  deleteCircuitGroup: (v: unknown) => deleteGroupMock(v),
}));

beforeEach(() => {
  fetchCircuitsMock.mockReset();
  putCircuitMock.mockReset();
  deleteCircuitMock.mockReset();
  fetchGroupsMock.mockReset();
  putGroupMock.mockReset();
  deleteGroupMock.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('CircuitsConfigPanel', () => {
  it('renders one editor per circuit and saves the form', async () => {
    fetchCircuitsMock.mockResolvedValue({
      circuits: [
        {
          id: 6,
          name: 'Pool',
          type: { val: 1 },
          freeze: true,
          eggTimer: 720,
          showInFeatures: true,
          master: 1,
        },
      ],
      functions: [
        { val: 1, name: 'pool', desc: 'Pool' },
        { val: 0, name: 'generic', desc: 'Generic' },
      ],
    });
    fetchGroupsMock.mockResolvedValue({ circuitGroups: [], circuits: [], circuitStates: [] });
    putCircuitMock.mockResolvedValue({});

    wrap(<CircuitsConfigPanel />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Save Circuit/i })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: /Save Circuit/i }));
    await waitFor(() => expect(putCircuitMock).toHaveBeenCalled());
    const v = putCircuitMock.mock.calls[0]?.[0] as { id: number; eggTimer: number };
    expect(v.id).toBe(6);
    expect(v.eggTimer).toBe(720);
  });

  it('shows the empty state when no circuits exist', async () => {
    fetchCircuitsMock.mockResolvedValue({ circuits: [], functions: [] });
    fetchGroupsMock.mockResolvedValue({ circuitGroups: [], circuits: [], circuitStates: [] });

    wrap(<CircuitsConfigPanel />);
    await waitFor(() => expect(screen.getByText(/No circuits configured/i)).toBeInTheDocument());
  });

  it('renders circuit groups and saves the form including type=2', async () => {
    fetchCircuitsMock.mockResolvedValue({ circuits: [], functions: [] });
    fetchGroupsMock.mockResolvedValue({
      circuitGroups: [
        {
          id: 192,
          name: 'Backyard',
          eggTimer: 60,
          showInFeatures: true,
          type: 2,
          circuits: [{ circuit: 1, desiredState: { val: 1 } }],
        },
      ],
      circuits: [
        { id: 1, name: 'Spa' },
        { id: 6, name: 'Pool' },
      ],
      circuitStates: [
        { val: 1, name: 'on', desc: 'On' },
        { val: 0, name: 'off', desc: 'Off' },
      ],
    });
    putGroupMock.mockResolvedValue({});

    wrap(<CircuitsConfigPanel />);
    // Switch to groups tab.
    await userEvent.click(screen.getByRole('tab', { name: /Circuit Groups/i }));
    await waitFor(() => expect(screen.getByDisplayValue('Backyard')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Group/i }));
    await waitFor(() => expect(putGroupMock).toHaveBeenCalled());
    const v = putGroupMock.mock.calls[0]?.[0] as {
      id: number;
      type: number;
      circuits: Array<{ circuit: number }>;
    };
    expect(v.id).toBe(192);
    expect(v.type).toBe(2);
    expect(v.circuits).toHaveLength(1);
    expect(v.circuits[0]?.circuit).toBe(1);
  });
});
