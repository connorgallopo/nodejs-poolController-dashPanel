import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SystemDelaysCard } from './SystemDelaysCard';

describe('SystemDelaysCard', () => {
  it('renders the active delay flags', () => {
    render(<SystemDelaysCard data={{ valveDelay: true, heaterStartupDelay: true }} />);
    expect(screen.getByText(/Valve/)).toBeInTheDocument();
    expect(screen.getByText(/Heater Startup/)).toBeInTheDocument();
  });

  it('shows an empty state when nothing is delayed', () => {
    render(<SystemDelaysCard data={{}} />);
    expect(screen.getByText('No active delays.')).toBeInTheDocument();
  });
});
