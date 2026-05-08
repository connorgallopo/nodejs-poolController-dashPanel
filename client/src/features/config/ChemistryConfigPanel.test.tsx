import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChemistryConfigPanel } from './ChemistryConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchChlor = vi.fn();
const putChlor = vi.fn();
const deleteChlor = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchChlorinatorOptions: () => fetchChlor(),
  putChlorinatorConfig: (v: unknown) => putChlor(v),
  deleteChlorinatorConfig: (v: unknown) => deleteChlor(v),
  // The chem-controller and chem-doser placeholders don't call these in M5b.1
  // but vi.mock requires the full module surface so future wiring doesn't
  // silently break this test.
  fetchChemControllerOptions: vi.fn(),
  putChemControllerConfig: vi.fn(),
  deleteChemControllerConfig: vi.fn(),
  fetchChemDoserOptions: vi.fn(),
  putChemDoserConfig: vi.fn(),
  deleteChemDoserConfig: vi.fn(),
}));

beforeEach(() => {
  fetchChlor.mockReset();
  putChlor.mockReset();
  deleteChlor.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('ChemistryConfigPanel', () => {
  it('renders the chlorinator sub-tab with editors and saves edits', async () => {
    fetchChlor.mockResolvedValue({
      chlorinators: [
        {
          id: 1,
          name: 'IntelliChlor',
          body: 0,
          poolSetpoint: 50,
          spaSetpoint: 10,
          superChlorHours: 8,
          saltTarget: 3400,
          master: 0,
          model: 0,
        },
      ],
      bodies: [
        { val: 0, name: 'pool', desc: 'Pool' },
        { val: 1, name: 'spa', desc: 'Spa' },
      ],
      models: [],
    });
    putChlor.mockResolvedValue({});

    wrap(<ChemistryConfigPanel />);
    await waitFor(() => expect(screen.getByDisplayValue('IntelliChlor')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Chlorinator/i }));
    await waitFor(() => expect(putChlor).toHaveBeenCalled());
    const sent = putChlor.mock.calls[0]?.[0] as { id: number; saltTarget: number };
    expect(sent.id).toBe(1);
    expect(sent.saltTarget).toBe(3400);
  });

  it('renders sub-tab triggers for chlorinator, controllers, and dosers', () => {
    fetchChlor.mockResolvedValue({ chlorinators: [], bodies: [], models: [] });

    wrap(<ChemistryConfigPanel />);
    expect(screen.getByRole('tab', { name: /Chlorinator/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Controllers/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Dosers/i })).toBeInTheDocument();
  });

  it('shows an empty-state message when no chlorinators are configured', async () => {
    fetchChlor.mockResolvedValue({ chlorinators: [], bodies: [], models: [] });

    wrap(<ChemistryConfigPanel />);
    await waitFor(() =>
      expect(screen.getByText(/No chlorinators configured/i)).toBeInTheDocument(),
    );
  });
});
