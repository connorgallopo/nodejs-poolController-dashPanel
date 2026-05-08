import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Circuit, LightGroup } from '@/lib/schemas';
import { LightsPanel } from './LightsPanel';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function harness() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, wrapper };
}

describe('LightsPanel', () => {
  it('renders nothing when no lights or groups are cached', () => {
    const { wrapper: Wrapper } = harness();
    const { container } = render(
      <Wrapper>
        <LightsPanel />
      </Wrapper>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a tile for circuits with a lightingTheme', () => {
    const { qc, wrapper: Wrapper } = harness();
    qc.setQueryData<Circuit[]>(
      ['circuits'],
      [
        { id: 7, name: 'Pool Light', isOn: true, lightingTheme: { desc: 'Sunset' } },
        { id: 8, name: 'Cleaner', isOn: false }, // no theme — should not render
      ],
    );
    qc.setQueryData<LightGroup[]>(
      ['lights', 'groups'],
      [{ id: 192, name: 'WaterColors', isOn: false }],
    );

    render(
      <Wrapper>
        <LightsPanel />
      </Wrapper>,
    );

    expect(screen.getByText('Pool Light')).toBeInTheDocument();
    expect(screen.getByText('WaterColors')).toBeInTheDocument();
    expect(screen.queryByText('Cleaner')).not.toBeInTheDocument();
  });
});
