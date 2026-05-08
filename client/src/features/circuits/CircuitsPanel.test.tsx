import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Circuit, CircuitGroup, Feature } from '@/lib/schemas';
import { CircuitsPanel } from './CircuitsPanel';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('CircuitsPanel', () => {
  it('renders a placeholder when nothing is cached', () => {
    const { wrapper: Wrapper } = harness();
    render(
      <Wrapper>
        <CircuitsPanel />
      </Wrapper>,
    );
    expect(screen.getByText(/Waiting for circuit data/i)).toBeInTheDocument();
  });

  it('renders cached circuits, features, and circuit groups', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Circuit[]>(['circuits'], [{ id: 7, name: 'Cleaner', isOn: false }]);
    qc.setQueryData<Feature[]>(['features'], [{ id: 129, name: 'Spillover', isOn: true }]);
    qc.setQueryData<CircuitGroup[]>(['circuitGroups'], [{ id: 192, name: 'Spa Mode' }]);

    render(
      <Wrapper>
        <CircuitsPanel />
      </Wrapper>,
    );

    expect(screen.getByText('Cleaner')).toBeInTheDocument();
    expect(screen.getByText('Spillover')).toBeInTheDocument();
    expect(screen.getByText('Spa Mode')).toBeInTheDocument();
  });
});
