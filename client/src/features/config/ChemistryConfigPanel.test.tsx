import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChemistryConfigPanel } from './ChemistryConfigPanel';

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('ChemistryConfigPanel', () => {
  it('renders sub-tab triggers for chlorinator, controllers, and dosers', () => {
    wrap(<ChemistryConfigPanel />);
    expect(screen.getByRole('tab', { name: /Chlorinator/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Controllers/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Dosers/i })).toBeInTheDocument();
  });

  it('renders the chlorinator placeholder copy by default', () => {
    wrap(<ChemistryConfigPanel />);
    expect(
      screen.getByText(/Chlorinator configuration .*not yet ported/i),
    ).toBeInTheDocument();
  });
});
