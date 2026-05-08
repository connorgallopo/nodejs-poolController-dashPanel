import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChemLevel } from './ChemLevel';

describe('ChemLevel', () => {
  it('renders the chemical label and current reading', () => {
    render(<ChemLevel data={{ level: 7.4, setpoint: 7.6 }} label="pH" />);
    expect(screen.getByText('pH')).toBeInTheDocument();
    expect(screen.getByText('7.4')).toBeInTheDocument();
    expect(screen.getByText('target 7.6')).toBeInTheDocument();
  });
});
