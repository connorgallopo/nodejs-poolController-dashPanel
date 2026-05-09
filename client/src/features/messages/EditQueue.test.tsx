import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EditQueue } from './EditQueue';

describe('EditQueue', () => {
  it('requires a name', () => {
    const onSave = vi.fn();
    render(<EditQueue onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: /Save Queue/ }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Name is required/)).toBeInTheDocument();
  });
  it('passes trimmed values to onSave', () => {
    const onSave = vi.fn();
    render(<EditQueue onSave={onSave} initial={{ name: 'Foo ', description: '  bar' }} />);
    fireEvent.click(screen.getByRole('button', { name: /Save Queue/ }));
    expect(onSave).toHaveBeenCalledWith({ id: undefined, name: 'Foo', description: 'bar' });
  });
});
