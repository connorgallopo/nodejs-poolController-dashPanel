import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CircuitGroupCard } from './CircuitGroupCard';

describe('CircuitGroupCard', () => {
  it('renders the group name and member count', () => {
    render(
      <CircuitGroupCard
        data={{
          id: 192,
          name: 'Spa Mode',
          isOn: false,
          circuits: [{ id: 1 }, { id: 6 }],
        }}
      />,
    );
    expect(screen.getByText('Spa Mode')).toBeInTheDocument();
    expect(screen.getByText('2 circuits')).toBeInTheDocument();
  });
});
