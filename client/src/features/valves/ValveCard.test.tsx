import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ValveCard } from './ValveCard';

describe('ValveCard', () => {
  it('renders the valve name and current position', () => {
    render(<ValveCard data={{ id: 1, name: 'Intake', isDiverted: true }} />);
    expect(screen.getByText('Intake')).toBeInTheDocument();
    expect(screen.getByText('Diverted')).toBeInTheDocument();
  });
});
