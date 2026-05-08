import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CircuitGrid } from './CircuitGrid';

describe('CircuitGrid', () => {
  it('renders one tile per circuit', () => {
    render(
      <CircuitGrid
        circuits={[
          { id: 1, name: 'Spa', isOn: false },
          { id: 6, name: 'Pool', isOn: true },
        ]}
      />,
    );
    expect(screen.getByText('Spa')).toBeInTheDocument();
    expect(screen.getByText('Pool')).toBeInTheDocument();
  });
});
