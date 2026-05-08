import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SchedulesConfigPanel } from './SchedulesConfigPanel';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn();
const putMock = vi.fn();
const deleteMock = vi.fn();
vi.mock('@/lib/api', () => ({
  fetchScheduleOptions: () => fetchMock(),
  putScheduleConfig: (v: unknown) => putMock(v),
  deleteScheduleConfig: (v: unknown) => deleteMock(v),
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

describe('SchedulesConfigPanel', () => {
  it('renders schedules and submits a save', async () => {
    fetchMock.mockResolvedValue({
      schedules: [
        {
          id: 1,
          circuit: 6,
          startTime: 480,
          endTime: 1020,
          scheduleDays: { val: 127 },
          scheduleType: { val: 0 },
          display: 'Daily 8am-5pm',
        },
      ],
      circuits: [{ id: 6, name: 'Pool' }],
      scheduleDays: [
        { val: 1, bitval: 1, desc: 'Sunday', dow: 0 },
        { val: 2, bitval: 2, desc: 'Monday', dow: 1 },
      ],
      scheduleTypes: [{ val: 0, name: 'repeat', desc: 'Repeats' }],
    });
    putMock.mockResolvedValue({});

    wrap(<SchedulesConfigPanel />);
    await waitFor(() => expect(screen.getByText('Daily 8am-5pm')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /Save Schedule/i }));
    await waitFor(() => expect(putMock).toHaveBeenCalled());
    const v = putMock.mock.calls[0]?.[0] as { id: number; scheduleDays: number };
    expect(v.id).toBe(1);
    // initial bitmask 127 round-trips unchanged when the user doesn't toggle days
    expect(v.scheduleDays).toBe(127);
  });

  it('shows the empty state when no schedules exist', async () => {
    fetchMock.mockResolvedValue({
      schedules: [],
      circuits: [],
      scheduleDays: [],
      scheduleTypes: [],
    });
    wrap(<SchedulesConfigPanel />);
    await waitFor(() => expect(screen.getByText(/No schedules configured/i)).toBeInTheDocument());
  });
});
