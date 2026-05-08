import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppHeader } from './AppHeader';

describe('AppHeader', () => {
  it('renders the controller name from props', () => {
    render(<AppHeader equipment={{ name: 'Backyard', softwareVersion: '1.2.3' }} />);
    expect(screen.getByText('Backyard')).toBeInTheDocument();
    expect(screen.getByText('v1.2.3')).toBeInTheDocument();
  });
});
