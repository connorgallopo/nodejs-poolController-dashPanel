import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChemistryPanel } from './ChemistryPanel';

describe('ChemistryPanel', () => {
  it('renders tabs labeled with item counts', () => {
    render(
      <ChemistryPanel
        controllers={[{ id: 1, name: 'IntelliChem' }]}
        chlorinators={[{ id: 1, name: 'IntelliChlor' }]}
      />,
    );
    expect(screen.getByRole('tab', { name: /Chem \(1\)/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Chlorinators \(1\)/ })).toBeInTheDocument();
  });
});
