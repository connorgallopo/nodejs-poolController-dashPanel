import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { EntityFlow } from './EntityFlow';
import { useMessageStore } from './messageStore';

describe('EntityFlow', () => {
  it('lists matching packets when an entity is selected', () => {
    act(() => {
      useMessageStore.getState().clear();
      // Action 2 packet with circuit 6 ON (bit 5 in byte 2)
      useMessageStore.getState().addMessage({
        id: 99,
        port: 0,
        proto: 'broadcast',
        dir: 'in',
        pkt: [[], [], [165, 1, 15, 16, 2, 9], [12, 30, 0b00100000, 0, 0, 0, 0, 0, 0], []],
        ts: '2026-05-08T01:00:00.000Z',
      });
    });
    render(<EntityFlow />);
    expect(screen.getByText(/1 hits/)).toBeInTheDocument();
  });
});
