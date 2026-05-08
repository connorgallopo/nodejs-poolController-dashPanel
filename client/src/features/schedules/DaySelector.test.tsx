import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DaySelector } from './DaySelector';

describe('DaySelector', () => {
  it('renders a toggle for every day of the week', () => {
    render(<DaySelector value={['mon']} onChange={() => undefined} />);
    expect(screen.getAllByRole('button')).toHaveLength(7);
  });
});
