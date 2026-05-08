import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TempControl } from './TempControl';

describe('TempControl', () => {
  it('renders the setpoint spinner with the provided value', () => {
    render(<TempControl bodyId={1} setPoint={78} />);
    expect(screen.getByRole('spinbutton')).toHaveValue(78);
    expect(screen.getByText('°F')).toBeInTheDocument();
  });
});
