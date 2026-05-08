import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ValueSpinner } from './value-spinner';

describe('ValueSpinner', () => {
  it('fires onChange with value + step when increment is clicked', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ValueSpinner value={70} onChange={handleChange} step={2} aria-label="Setpoint" />);
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(handleChange).toHaveBeenCalledWith(72);
  });

  it('fires onChange with value - step when decrement is clicked', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ValueSpinner value={70} onChange={handleChange} step={5} />);
    await user.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(handleChange).toHaveBeenCalledWith(65);
  });

  it('clamps to max so increments past the ceiling are blocked', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ValueSpinner value={104} onChange={handleChange} max={104} />);
    const increase = screen.getByRole('button', { name: 'Increase' });
    expect(increase).toBeDisabled();
    await user.click(increase);
    expect(handleChange).not.toHaveBeenCalled();
  });
});
