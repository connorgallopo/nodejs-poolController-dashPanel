import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DoseHistory } from './DoseHistory';

describe('DoseHistory', () => {
  it('renders rows from the dose list', () => {
    render(
      <DoseHistory
        doses={[
          { id: 1, chem: 'pH', start: '2024-09-01', volumeDosed: 12 },
          { id: 2, chem: 'ORP', start: '2024-09-02', volumeDosed: 30 },
        ]}
      />,
    );
    expect(screen.getByText('pH')).toBeInTheDocument();
    expect(screen.getByText('ORP')).toBeInTheDocument();
  });

  it('shows an empty-state message when there is no history', () => {
    render(<DoseHistory doses={[]} />);
    expect(screen.getByText('No recent doses.')).toBeInTheDocument();
  });
});
