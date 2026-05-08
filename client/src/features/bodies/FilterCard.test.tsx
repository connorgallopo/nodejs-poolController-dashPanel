import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FilterCard } from './FilterCard';

describe('FilterCard', () => {
  it('renders filter name and PSI', () => {
    render(<FilterCard data={{ id: 1, name: 'Cartridge', psi: 12, needsCleaning: 35 }} />);
    expect(screen.getByText('Cartridge')).toBeInTheDocument();
    expect(screen.getByText('12 psi')).toBeInTheDocument();
  });
});
