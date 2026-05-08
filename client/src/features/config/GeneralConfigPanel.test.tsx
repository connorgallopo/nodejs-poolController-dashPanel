import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GeneralConfigPanel } from './GeneralConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn();
const putMock = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchGeneralOptions: () => fetchMock(),
  putGeneralConfig: (v: unknown) => putMock(v),
}));

beforeEach(() => {
  fetchMock.mockReset();
  putMock.mockReset();
});

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('GeneralConfigPanel', () => {
  it('shows a skeleton until options arrive', () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));
    wrap(<GeneralConfigPanel />);
    expect(screen.queryByText('Personal Information')).not.toBeInTheDocument();
  });

  it('renders the form once options arrive and submits values to the server', async () => {
    fetchMock.mockResolvedValue({
      pool: {
        alias: 'Backyard',
        owner: { name: 'Connor', phone: '555-1234' },
        location: { city: 'Orlando' },
      },
    });
    putMock.mockResolvedValue({});

    wrap(<GeneralConfigPanel />);

    await waitFor(() => expect(screen.getByText('Personal Information')).toBeInTheDocument());
    expect(screen.getByDisplayValue('Backyard')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Connor')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /^Save$/ }));
    await waitFor(() => expect(putMock).toHaveBeenCalled());
    const submitted = putMock.mock.calls[0]?.[0] as { alias?: string };
    expect(submitted?.alias).toBe('Backyard');
  });
});
