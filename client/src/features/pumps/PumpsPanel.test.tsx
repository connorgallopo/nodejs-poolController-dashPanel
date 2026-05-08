import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Pump } from '@/lib/schemas';
import { PumpsPanel } from './PumpsPanel';

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('PumpsPanel', () => {
  it('renders the empty state when no pumps cached', () => {
    const { wrapper: Wrapper } = harness();
    render(
      <Wrapper>
        <PumpsPanel />
      </Wrapper>,
    );
    expect(screen.getByText(/No pumps detected/i)).toBeInTheDocument();
  });

  it('renders a card per cached pump', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Pump[]>(['pumps'], [{ id: 1, name: 'Filter Pump', rpm: 1750, watts: 800 }]);
    render(
      <Wrapper>
        <PumpsPanel />
      </Wrapper>,
    );
    expect(screen.getByText('Filter Pump')).toBeInTheDocument();
  });
});
