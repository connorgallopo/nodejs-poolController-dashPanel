import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChemDoser } from './ChemDoser';

describe('ChemDoser', () => {
  it('renders the doser name and level', () => {
    render(
      <ChemDoser data={{ id: 1, name: 'pH Doser', level: 7.4, setpoint: 7.6, isDosing: true }} />,
    );
    expect(screen.getByText('pH Doser')).toBeInTheDocument();
    expect(screen.getByText('Dosing')).toBeInTheDocument();
    expect(screen.getByText('7.4')).toBeInTheDocument();
  });
});
