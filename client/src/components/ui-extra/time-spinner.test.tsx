import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { TimeSpinner } from './time-spinner';

describe('TimeSpinner', () => {
  it('fires onChange with the new HH:mm string when the input changes', () => {
    const handleChange = vi.fn();
    render(<TimeSpinner value="08:00" onChange={handleChange} aria-label="Start time" />);
    const input = screen.getByLabelText('Start time');
    fireEvent.change(input, { target: { value: '09:30' } });
    expect(handleChange).toHaveBeenCalledWith('09:30');
  });

  it('renders the provided value', () => {
    render(<TimeSpinner value="14:15" onChange={() => undefined} aria-label="Stop time" />);
    expect(screen.getByLabelText('Stop time')).toHaveValue('14:15');
  });
});
