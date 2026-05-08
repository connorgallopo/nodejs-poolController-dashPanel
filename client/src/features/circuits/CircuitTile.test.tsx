import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CircuitTile } from './CircuitTile';

describe('CircuitTile', () => {
  it('renders circuit name and id', () => {
    render(<CircuitTile data={{ id: 6, name: 'Pool Light', isOn: true }} />);
    expect(screen.getByText('Pool Light')).toBeInTheDocument();
    expect(screen.getByText('id: 6')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeChecked();
  });
});
