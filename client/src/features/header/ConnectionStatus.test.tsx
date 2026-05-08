import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConnectionStatus } from './ConnectionStatus';

describe('ConnectionStatus', () => {
  it('renders the connected status with custom label', () => {
    render(<ConnectionStatus status="connected" label="Live" />);
    expect(screen.getByRole('status')).toHaveTextContent('Live');
  });

  it('falls back to the status string when no label is provided', () => {
    render(<ConnectionStatus status="disconnected" />);
    expect(screen.getByRole('status')).toHaveTextContent('disconnected');
  });
});
