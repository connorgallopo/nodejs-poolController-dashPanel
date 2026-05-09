import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { MessageDetail } from './MessageDetail';
import { useMessageStore } from './messageStore';

describe('MessageDetail', () => {
  it('shows the placeholder with no selection', () => {
    act(() => {
      useMessageStore.getState().clear();
    });
    render(<MessageDetail />);
    expect(screen.getByText(/Select a message/i)).toBeInTheDocument();
  });

  it('renders header/payload bytes for a selected packet', () => {
    act(() => {
      useMessageStore.getState().clear();
      useMessageStore.getState().addMessage({
        id: 42,
        port: 0,
        proto: 'broadcast',
        dir: 'in',
        pkt: [[], [], [165, 1, 15, 16, 2, 3], [12, 30, 32], []],
        ts: '2026-05-08T01:00:00.000Z',
      });
      useMessageStore.getState().setSelectedId(42);
    });
    render(<MessageDetail />);
    expect(screen.getByText('Message Details')).toBeInTheDocument();
    expect(screen.getByText('Action:')).toBeInTheDocument();
  });
});
