import { describe, expect, it } from 'vitest';
import { extractEntityState, parsePacketLog, type Packet } from './entityFlowParser';

// These exercise the bit-extraction primitives against the documented
// IntelliCenter offsets. Cribbed directly from AGENTS.md so the offsets
// stay encoded in the test if anyone tries to "fix" them later.
function action2Packet(payload: number[]): Packet {
  return {
    isValid: true,
    _id: 1,
    portId: 0,
    responseFor: null,
    protocol: 'broadcast',
    direction: 'in',
    padding: [],
    preamble: [],
    header: [165, 1, 15, 16, 2, payload.length],
    payload,
    term: [],
    timestamp: '2026-05-08T00:00:00.000Z',
  };
}

describe('parsePacketLog', () => {
  it('parses newline-delimited JSON entries with full pkt arrays', () => {
    const log = [
      JSON.stringify({
        port: 0,
        id: 100,
        valid: true,
        dir: 'in',
        proto: 'broadcast',
        pkt: [[255], [255, 0, 255], [165, 1, 15, 16, 2, 29], [0, 0, 0], [16, 165]],
        ts: '2026-05-08T00:00:00.000Z',
      }),
      JSON.stringify({
        port: 0,
        id: 101,
        pkt: [[], [], [165, 1, 15, 16, 2, 29], [1, 2, 3]],
      }),
      '   ',
      'not json',
    ].join('\n');
    const packets = parsePacketLog(log);
    expect(packets).toHaveLength(2);
    expect(packets[0]?._id).toBe(100);
    expect(packets[0]?.header[4]).toBe(2);
    expect(packets[1]?.term).toEqual([]);
  });
});

describe('extractEntityState — circuits', () => {
  // AGENTS.md: Action 2 circuit byte 2, bit 0 = Spa (C1), bit 5 = Pool (C6).
  it('reads Spa (circuit 1) from Action 2 byte 2 bit 0', () => {
    const pkt = action2Packet([12, 30, 0b00000001, 0, 0, 0, 0, 0, 0]);
    const r = extractEntityState(pkt, 'circuits', 1);
    expect(r?.state).toBe(true);
  });
  it('reads Pool (circuit 6) from Action 2 byte 2 bit 5', () => {
    const pkt = action2Packet([12, 30, 0b00100000, 0, 0, 0, 0, 0, 0]);
    const r = extractEntityState(pkt, 'circuits', 6);
    expect(r?.state).toBe(true);
  });
  it('returns OFF when the bit is clear', () => {
    const pkt = action2Packet([12, 30, 0, 0, 0, 0, 0, 0, 0]);
    const r = extractEntityState(pkt, 'circuits', 6);
    expect(r?.state).toBe(false);
  });
});

describe('extractEntityState — features (Action 2)', () => {
  it('reads feature 129 from byte 7 bit 0', () => {
    // payload[0..6] = [hours, mins, c1-8, c9-16, c17-24, c25-32, c33-40], payload[7]=features
    const pkt = action2Packet([12, 30, 0, 0, 0, 0, 0, 0b00000001, 0]);
    const r = extractEntityState(pkt, 'features', 129);
    expect(r?.state).toBe(true);
  });
  it('reads feature 137 from byte 8 bit 0', () => {
    const pkt = action2Packet([12, 30, 0, 0, 0, 0, 0, 0, 0b00000001]);
    const r = extractEntityState(pkt, 'features', 137);
    expect(r?.state).toBe(true);
  });
});

describe('extractEntityState — body state', () => {
  it('reports Pool body ON when Action 2 circuit 6 is set', () => {
    const pkt = action2Packet([12, 30, 0b00100000, 0, 0, 0, 0, 0, 0]);
    const r = extractEntityState(pkt, 'bodyState', 1);
    expect(r?.state).toBe(true);
    expect(r?.stateType).toBe('bodyState');
  });
});
