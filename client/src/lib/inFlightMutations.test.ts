import { describe, it, expect, beforeEach, vi } from 'vitest';
import { register, unregister, isInFlight, enqueue, drain, reset } from './inFlightMutations';

beforeEach(() => {
  reset();
});

describe('inFlightMutations', () => {
  it('reports in-flight status after register and clears on unregister', () => {
    expect(isInFlight('circuit:6')).toBe(false);
    register('circuit:6', 'm1');
    expect(isInFlight('circuit:6')).toBe(true);
    unregister('circuit:6', 'm1');
    expect(isInFlight('circuit:6')).toBe(false);
  });

  it('does not unregister when a newer mutation has overwritten the id', () => {
    register('circuit:6', 'm1');
    register('circuit:6', 'm2');
    unregister('circuit:6', 'm1');
    expect(isInFlight('circuit:6')).toBe(true);
    unregister('circuit:6', 'm2');
    expect(isInFlight('circuit:6')).toBe(false);
  });

  it('drains queued callbacks in receipt order and empties the queue', () => {
    const calls: number[] = [];
    enqueue('circuit:6', () => calls.push(1));
    enqueue('circuit:6', () => calls.push(2));
    drain('circuit:6');
    expect(calls).toEqual([1, 2]);
    // Subsequent drain on the same key is a no-op.
    drain('circuit:6');
    expect(calls).toEqual([1, 2]);
  });

  it('keeps queues isolated per key', () => {
    const aSpy = vi.fn();
    const bSpy = vi.fn();
    enqueue('circuit:6', aSpy);
    enqueue('body:1', bSpy);
    drain('circuit:6');
    expect(aSpy).toHaveBeenCalledOnce();
    expect(bSpy).not.toHaveBeenCalled();
    drain('body:1');
    expect(bSpy).toHaveBeenCalledOnce();
  });

  it('reset clears both in-flight and queue maps', () => {
    register('circuit:6', 'm1');
    enqueue('circuit:6', () => {});
    reset();
    expect(isInFlight('circuit:6')).toBe(false);
    const spy = vi.fn();
    enqueue('circuit:6', spy);
    drain('circuit:6');
    expect(spy).toHaveBeenCalledOnce();
  });
});
