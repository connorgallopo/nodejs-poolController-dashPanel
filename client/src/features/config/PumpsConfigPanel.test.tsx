import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PumpsConfigPanel } from './PumpsConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchPumpsMock = vi.fn();
const putPumpMock = vi.fn();
const deletePumpMock = vi.fn();

vi.mock('@/lib/api', () => ({
  fetchPumpOptions: () => fetchPumpsMock(),
  putPump: (v: unknown) => putPumpMock(v),
  deletePump: (v: unknown) => deletePumpMock(v),
}));

beforeEach(() => {
  fetchPumpsMock.mockReset();
  putPumpMock.mockReset();
  deletePumpMock.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

const VS_PUMP_FIXTURE = {
  pumps: [
    {
      id: 1,
      name: 'IntelliFlo VS',
      type: { val: 1, name: 'vs' },
      body: 0,
      address: 96,
      minSpeed: 450,
      maxSpeed: 3450,
      primingTime: 0,
      primingSpeed: 1000,
      circuits: [{ circuit: 6, speed: 2400, units: { val: 0, name: 'rpm' } }],
    },
  ],
  pumpTypes: [
    {
      val: 1,
      name: 'vs',
      desc: 'IntelliFlo VS',
      hasAddress: true,
      hasBody: false,
      maxCircuits: 8,
      maxRelays: 0,
      minSpeed: 450,
      maxSpeed: 3450,
      maxPrimingTime: 6,
      addresses: [96, 97, 98, 99],
    },
  ],
  pumpUnits: [
    { val: 0, name: 'rpm', desc: 'RPM' },
    { val: 1, name: 'gpm', desc: 'GPM' },
  ],
  bodies: [
    { val: 0, desc: 'Pool' },
    { val: 1, desc: 'Spa' },
  ],
  circuits: [
    { id: 1, name: 'Spa' },
    { id: 6, name: 'Pool' },
  ],
  rs485ports: [{ portId: 0, name: 'Default' }],
  maxPumps: 8,
};

describe('PumpsConfigPanel', () => {
  it('renders an editor for the selected variable-speed pump and saves it', async () => {
    fetchPumpsMock.mockResolvedValue(VS_PUMP_FIXTURE);
    putPumpMock.mockResolvedValue({});

    wrap(<PumpsConfigPanel />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Save Pump/i })).toBeInTheDocument(),
    );

    // VS form exposes the circuit→RPM table with the seeded row.
    expect(screen.getByDisplayValue('IntelliFlo VS')).toBeInTheDocument();
    expect(screen.getByDisplayValue(2400)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Save Pump/i }));
    await waitFor(() => expect(putPumpMock).toHaveBeenCalled());
    const v = putPumpMock.mock.calls[0]?.[0] as {
      id: number;
      name: string;
      circuits: Array<{ circuit: number; speed: number }>;
    };
    expect(v.id).toBe(1);
    expect(v.name).toBe('IntelliFlo VS');
    expect(v.circuits).toHaveLength(1);
    expect(v.circuits[0]?.circuit).toBe(6);
    expect(v.circuits[0]?.speed).toBe(2400);
  });

  it('shows the empty state when no pumps exist', async () => {
    fetchPumpsMock.mockResolvedValue({
      pumps: [],
      pumpTypes: [],
      pumpUnits: [],
      bodies: [],
      circuits: [],
    });

    wrap(<PumpsConfigPanel />);
    await waitFor(() => expect(screen.getByText(/No pumps configured/i)).toBeInTheDocument());
  });

  it('renders the schema-aware shell for non-VS pump types', async () => {
    fetchPumpsMock.mockResolvedValue({
      ...VS_PUMP_FIXTURE,
      pumps: [
        {
          id: 2,
          name: 'Booster',
          type: { val: 5, name: 'ss' },
          body: 0,
          address: 100,
        },
      ],
      pumpTypes: [
        {
          val: 5,
          name: 'ss',
          desc: 'Single Speed',
          hasAddress: true,
          hasBody: true,
          maxCircuits: 0,
          maxRelays: 1,
          addresses: [100, 101],
        },
      ],
    });

    wrap(<PumpsConfigPanel />);
    await waitFor(() => expect(screen.getByDisplayValue('Booster')).toBeInTheDocument());

    // Stub editor surfaces the legacy-page hint and omits the RPM table.
    expect(screen.getByText(/legacy \/config page/i)).toBeInTheDocument();
    expect(screen.queryByText(/Pump Circuits/i)).not.toBeInTheDocument();
  });
});
