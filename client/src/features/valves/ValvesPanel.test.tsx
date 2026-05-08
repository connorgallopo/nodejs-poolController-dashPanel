import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Valve } from '@/lib/schemas';
import { ValvesPanel } from './ValvesPanel';

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('ValvesPanel', () => {
  it('renders nothing when no valves are cached', () => {
    const { wrapper: Wrapper } = harness();
    const { container } = render(
      <Wrapper>
        <ValvesPanel />
      </Wrapper>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a card per cached valve', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Valve[]>(['valves'], [{ id: 1, name: 'Intake', isDiverted: true }]);
    render(
      <Wrapper>
        <ValvesPanel />
      </Wrapper>,
    );
    expect(screen.getByText('Intake')).toBeInTheDocument();
  });
});
