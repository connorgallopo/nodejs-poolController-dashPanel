import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FeatureTile } from './FeatureTile';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('FeatureTile', () => {
  it('renders feature name', () => {
    wrap(<FeatureTile data={{ id: 129, name: 'Cleaner', isOn: false }} />);
    expect(screen.getByText('Cleaner')).toBeInTheDocument();
  });
});
