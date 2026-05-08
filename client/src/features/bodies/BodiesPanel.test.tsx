import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Body } from '@/lib/schemas';
import { BodiesPanel } from './BodiesPanel';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('BodiesPanel', () => {
  it('shows the placeholder when no bodies are cached', () => {
    const { wrapper: Wrapper } = harness();
    render(
      <Wrapper>
        <BodiesPanel />
      </Wrapper>,
    );
    expect(screen.getByText(/Waiting for body data/i)).toBeInTheDocument();
  });

  it('renders one BodyCard per cached body', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Body[]>(
      ['bodies'],
      [
        { id: 1, name: 'Pool', circuit: 6, temp: 78, setPoint: 80, isOn: true },
        { id: 2, name: 'Spa', circuit: 1, temp: 102, setPoint: 104, isOn: false },
      ],
    );
    render(
      <Wrapper>
        <BodiesPanel />
      </Wrapper>,
    );
    expect(screen.getByText('Pool')).toBeInTheDocument();
    expect(screen.getByText('Spa')).toBeInTheDocument();
  });
});
