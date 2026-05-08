import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ServiceModeDialog } from './ServiceModeDialog';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('ServiceModeDialog', () => {
  it('does not render when closed', () => {
    wrap(<ServiceModeDialog open={false} onOpenChange={() => undefined} />);
    expect(screen.queryByText('Service Mode')).not.toBeInTheDocument();
  });

  it('renders the three modes when open', () => {
    wrap(<ServiceModeDialog open={true} onOpenChange={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Auto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Service/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Begin Timeout/ })).toBeInTheDocument();
  });
});
