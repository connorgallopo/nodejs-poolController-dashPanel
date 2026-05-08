import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CircuitTile } from './CircuitTile';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('CircuitTile', () => {
  it('renders circuit name and id', () => {
    wrap(<CircuitTile data={{ id: 6, name: 'Pool Light', isOn: true }} />);
    expect(screen.getByText('Pool Light')).toBeInTheDocument();
    expect(screen.getByText('id: 6')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeChecked();
  });
});
