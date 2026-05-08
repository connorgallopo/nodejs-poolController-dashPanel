import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BodiesConfigPanel } from './BodiesConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn();
const putMock = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchBodyOptions: () => fetchMock(),
  putBodyConfig: (v: unknown) => putMock(v),
}));

beforeEach(() => {
  fetchMock.mockReset();
  putMock.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('BodiesConfigPanel', () => {
  it('renders one editor per body and submits the saved values', async () => {
    fetchMock.mockResolvedValue({
      bodies: [{ id: 1, name: 'Pool', capacity: 20000, showInDashboard: true }],
    });
    putMock.mockResolvedValue({});

    wrap(<BodiesConfigPanel />);
    await waitFor(() => expect(screen.getByDisplayValue('Pool')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Body/i }));
    await waitFor(() => expect(putMock).toHaveBeenCalled());
    const v = putMock.mock.calls[0]?.[0] as { id: number; name: string };
    expect(v.id).toBe(1);
    expect(v.name).toBe('Pool');
  });
});
