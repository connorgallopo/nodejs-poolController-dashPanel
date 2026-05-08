import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ControllerConfigPanel } from './ControllerConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchType = vi.fn();
const putType = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchControllerTypeOptions: () => fetchType(),
  putControllerType: (v: unknown) => putType(v),
  // Stubs for the placeholder sub-tabs — the panels don't currently call
  // these but vi.mock requires the full module surface so adding real
  // editors later doesn't silently break this test.
  fetchRS485Options: vi.fn(),
  fetchAppInterfaces: vi.fn(),
  fetchVirtualEquipmentOptions: vi.fn(),
}));

beforeEach(() => {
  fetchType.mockReset();
  putType.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('ControllerConfigPanel', () => {
  it('renders sub-tab triggers for each controller config area', () => {
    fetchType.mockResolvedValue({
      controllerType: 'intellicenter',
      controllerTypes: [
        {
          type: 'intellicenter',
          name: 'IntelliCenter',
          canChange: false,
          models: [{ val: 0, name: 'i5P', desc: 'i5P', bodies: 1 }],
        },
      ],
      equipment: { modules: [{ type: 0 }] },
    });

    wrap(<ControllerConfigPanel />);
    expect(screen.getByRole('tab', { name: /Controller Type/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /RS485/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Interfaces/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Virtual Equipment/i })).toBeInTheDocument();
  });

  it('renders the active panel type and locks the model dropdown when canChange is false', async () => {
    fetchType.mockResolvedValue({
      controllerType: 'intellicenter',
      controllerTypes: [
        {
          type: 'intellicenter',
          name: 'IntelliCenter',
          canChange: false,
          models: [
            { val: 0, name: 'i5P', desc: 'i5P', bodies: 1 },
            { val: 1, name: 'i10D', desc: 'i10D Dual Body', dual: true },
          ],
        },
      ],
      equipment: { modules: [{ type: 0 }] },
    });

    wrap(<ControllerConfigPanel />);
    // Narrative reflects the active model — wait on it directly so the assertion
    // doesn't race the dropdown's first paint (it renders after the initial form
    // values resolve).
    await waitFor(() => expect(screen.getByText(/single body controller/i)).toBeInTheDocument());
    expect(screen.getByText('IntelliCenter')).toBeInTheDocument();
    // Real OCPs report canChange=false — the Save Model button must not render
    // since the model dropdown is locked and there's nothing to submit.
    expect(screen.queryByRole('button', { name: /Save Model/i })).not.toBeInTheDocument();
  });

  it('saves a new model selection when canChange is true', async () => {
    fetchType.mockResolvedValue({
      controllerType: 'nixie',
      controllerTypes: [
        {
          type: 'nixie',
          name: 'Nixie',
          canChange: true,
          models: [
            { val: 0, name: 'single', desc: 'Single Body', bodies: 1 },
            { val: 1, name: 'shared', desc: 'Shared Body', shared: true },
          ],
        },
      ],
      equipment: { modules: [{ type: 0 }] },
    });
    putType.mockResolvedValue({});

    wrap(<ControllerConfigPanel />);
    const saveBtn = await screen.findByRole('button', { name: /Save Model/i });
    await userEvent.click(saveBtn);

    await waitFor(() => expect(putType).toHaveBeenCalled());
    const sent = putType.mock.calls[0]?.[0] as { controllerType: string; model: number };
    expect(sent.controllerType).toBe('nixie');
    expect(sent.model).toBe(0);
  });

  it('shows placeholder copy on the RS485 sub-tab', async () => {
    fetchType.mockResolvedValue({
      controllerType: 'intellicenter',
      controllerTypes: [
        {
          type: 'intellicenter',
          name: 'IntelliCenter',
          canChange: false,
          models: [{ val: 0, name: 'i5P', desc: 'i5P', bodies: 1 }],
        },
      ],
      equipment: { modules: [{ type: 0 }] },
    });

    wrap(<ControllerConfigPanel />);
    await userEvent.click(screen.getByRole('tab', { name: /^RS485$/i }));
    expect(screen.getByText(/RS485 port configuration/i)).toBeInTheDocument();
  });
});
