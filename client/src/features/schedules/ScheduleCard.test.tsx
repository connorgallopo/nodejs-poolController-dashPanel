import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScheduleCard } from './ScheduleCard';

describe('ScheduleCard', () => {
  it('renders the schedule id and display text', () => {
    render(<ScheduleCard data={{ id: 1, display: 'Daily 6am-8am', isActive: true }} />);
    expect(screen.getByText('Schedule 1')).toBeInTheDocument();
    expect(screen.getByText('Daily 6am-8am')).toBeInTheDocument();
  });
});
