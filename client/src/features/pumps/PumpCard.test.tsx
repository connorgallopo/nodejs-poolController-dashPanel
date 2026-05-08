import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PumpCard } from './PumpCard';

describe('PumpCard', () => {
  it('renders pump name and live stats', () => {
    render(<PumpCard data={{ id: 1, name: 'Main Pump', rpm: 1750, watts: 320, flow: 65 }} />);
    expect(screen.getByText('Main Pump')).toBeInTheDocument();
    expect(screen.getByText('1750')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
  });
});
