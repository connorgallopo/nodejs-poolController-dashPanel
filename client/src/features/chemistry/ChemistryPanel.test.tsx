import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChemistryPanel } from './ChemistryPanel';

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('ChemistryPanel', () => {
  it('renders tabs labeled with item counts', () => {
    wrap(
      <ChemistryPanel
        controllers={[{ id: 1, name: 'IntelliChem' }]}
        chlorinators={[{ id: 1, name: 'IntelliChlor' }]}
        dosers={[]}
      />,
    );
    expect(screen.getByRole('tab', { name: /Chem \(1\)/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Chlorinators \(1\)/ })).toBeInTheDocument();
  });

  it('renders an empty state when no chemistry equipment is in the cache', () => {
    wrap(<ChemistryPanel />);
    expect(screen.getByText(/No chemistry equipment detected/i)).toBeInTheDocument();
  });
});
