import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BodyCard } from './BodyCard';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('BodyCard', () => {
  it('renders body name and current temperature', () => {
    wrap(<BodyCard data={{ id: 1, name: 'Pool', temp: 78, setPoint: 80, isOn: true }} />);
    expect(screen.getByText('Pool')).toBeInTheDocument();
    expect(screen.getByText('78°')).toBeInTheDocument();
    expect(screen.getByText('set 80°')).toBeInTheDocument();
  });
});
