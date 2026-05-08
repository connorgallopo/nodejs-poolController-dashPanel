import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BodyCard } from './BodyCard';

describe('BodyCard', () => {
  it('renders body name and current temperature', () => {
    render(<BodyCard data={{ id: 1, name: 'Pool', temp: 78, setPoint: 80, isOn: true }} />);
    expect(screen.getByText('Pool')).toBeInTheDocument();
    expect(screen.getByText('78°')).toBeInTheDocument();
    expect(screen.getByText('set 80°')).toBeInTheDocument();
  });
});
