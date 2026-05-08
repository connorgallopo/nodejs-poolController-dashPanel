import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CircuitGrid } from './CircuitGrid';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('CircuitGrid', () => {
  it('renders one tile per circuit', () => {
    wrap(
      <CircuitGrid
        circuits={[
          { id: 1, name: 'Spa', isOn: false },
          { id: 6, name: 'Pool', isOn: true },
        ]}
      />,
    );
    expect(screen.getByText('Spa')).toBeInTheDocument();
    expect(screen.getByText('Pool')).toBeInTheDocument();
  });
});
