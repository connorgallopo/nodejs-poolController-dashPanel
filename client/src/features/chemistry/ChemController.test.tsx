import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChemController } from './ChemController';

describe('ChemController', () => {
  it('renders the controller name and saturation index', () => {
    render(
      <ChemController
        data={{
          id: 1,
          name: 'IntelliChem',
          saturationIndex: -0.1,
          alkalinity: 80,
        }}
      />,
    );
    expect(screen.getByText('IntelliChem')).toBeInTheDocument();
    expect(screen.getByText('-0.1')).toBeInTheDocument();
  });
});
