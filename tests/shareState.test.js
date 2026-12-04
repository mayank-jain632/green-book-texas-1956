import { describe, expect, it } from 'vitest';
import { formatShareState, parseShareState } from '../src/lib/shareState.js';

describe('shareable view state', () => {
  it('round trips drive, distance, and layer choice', () => {
    const state = { routeId: 'houston-orange', buffer: 25, layers: { listings: false, towns: true } };
    expect(parseShareState(formatShareState(state))).toEqual(state);
  });

  it('uses defaults for invalid distance and layer names', () => {
    expect(parseShareState('#drive=el-paso-dallas&miles=500&layers=unknown')).toEqual({
      routeId: 'el-paso-dallas', buffer: 10, layers: { listings: true, towns: true },
    });
  });
});
