import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LightGroupCard } from './LightGroupCard';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('LightGroupCard', () => {
  it('renders the group name and current theme', () => {
    wrap(
      <LightGroupCard
        data={{
          id: 192,
          name: 'Backyard',
          isOn: true,
          lightingTheme: { val: 5, name: 'sunset', desc: 'Sunset' },
        }}
      />,
    );
    expect(screen.getByText('Backyard')).toBeInTheDocument();
    expect(screen.getByText('Sunset')).toBeInTheDocument();
  });
});
