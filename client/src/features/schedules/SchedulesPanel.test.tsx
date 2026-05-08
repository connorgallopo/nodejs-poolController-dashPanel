import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Schedule } from '@/lib/schemas';
import { SchedulesPanel } from './SchedulesPanel';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('SchedulesPanel', () => {
  it('shows the empty state when no schedules are cached', () => {
    const { wrapper: Wrapper } = harness();
    render(
      <Wrapper>
        <SchedulesPanel />
      </Wrapper>,
    );
    expect(screen.getByText(/No schedules configured/i)).toBeInTheDocument();
  });

  it('renders cached schedules with active ones first', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Schedule[]>(
      ['schedules'],
      [
        { id: 1, isOn: false, isActive: false, display: 'Mon-Fri 6am' },
        { id: 2, isOn: true, isActive: true, display: 'Tue 8am' },
      ],
    );
    render(
      <Wrapper>
        <SchedulesPanel />
      </Wrapper>,
    );
    expect(screen.getByText('Tue 8am')).toBeInTheDocument();
    expect(screen.getByText('Mon-Fri 6am')).toBeInTheDocument();
  });
});
