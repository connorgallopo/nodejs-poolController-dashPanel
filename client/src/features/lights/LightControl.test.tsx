import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LightControl } from './LightControl';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('LightControl', () => {
  it('renders the light name and active theme', () => {
    wrap(
      <LightControl
        data={{ id: 7, name: 'Pool Light', isOn: true, lightingTheme: { desc: 'Sunset' } }}
      />,
    );
    expect(screen.getByText('Pool Light')).toBeInTheDocument();
    expect(screen.getByText('Sunset')).toBeInTheDocument();
  });
});
