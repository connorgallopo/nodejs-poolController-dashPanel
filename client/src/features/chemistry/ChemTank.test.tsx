import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChemTank } from './ChemTank';

describe('ChemTank', () => {
  it('renders the percent remaining when level and capacity are provided', () => {
    render(<ChemTank data={{ level: 75, capacity: 100 }} label="pH Tank" />);
    expect(screen.getByText('pH Tank')).toBeInTheDocument();
    expect(screen.getByText('75% remaining')).toBeInTheDocument();
  });
});
