import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CircuitGroupCard } from './CircuitGroupCard';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('CircuitGroupCard', () => {
  it('renders the group name and member count', () => {
    wrap(
      <CircuitGroupCard
        data={{
          id: 192,
          name: 'Spa Mode',
          isOn: false,
          circuits: [{ id: 1 }, { id: 6 }],
        }}
      />,
    );
    expect(screen.getByText('Spa Mode')).toBeInTheDocument();
    expect(screen.getByText('2 circuits')).toBeInTheDocument();
  });
});
