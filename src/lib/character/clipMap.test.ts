// clipForState 매핑 단위테스트 (PRD 8.7)

import { describe, it, expect } from 'vitest';
import { clipForState } from './clipMap';

describe('clipForState', () => {
  it('CHANT + beat>0 → beat', () => {
    expect(clipForState('CHANT', 'C', 1)).toBe('beat');
    expect(clipForState('CHANT', 'L', 2)).toBe('beat');
  });

  it('CHANT + beat 0 → idle (박자 전)', () => {
    expect(clipForState('CHANT', 'C', 0)).toBe('idle');
  });

  it('REVEAL~RESULT → decide_방향', () => {
    expect(clipForState('REVEAL', 'L', 3)).toBe('decide_L');
    expect(clipForState('CAPTURE', 'C', 3)).toBe('decide_C');
    expect(clipForState('JUDGE', 'R', 3)).toBe('decide_R');
    expect(clipForState('RESULT_WIN', 'R', 3)).toBe('decide_R');
    expect(clipForState('RESULT_LOSE', 'L', 3)).toBe('decide_L');
  });

  it('IDLE/READY/GAP/VOID/PAUSED → idle 폴백', () => {
    expect(clipForState('IDLE', 'L', 0)).toBe('idle');
    expect(clipForState('ROUND_READY', 'R', 0)).toBe('idle');
    expect(clipForState('ROUND_GAP', 'C', 0)).toBe('idle');
    expect(clipForState('ROUND_VOID', 'L', 0)).toBe('idle');
    expect(clipForState('PAUSED_NO_TARGET', 'C', 0)).toBe('idle');
    expect(clipForState('GAME_OVER', 'R', 0)).toBe('idle');
  });

  it('CALIBRATING → idle', () => {
    expect(clipForState('CALIBRATING', 'C', 0)).toBe('idle');
  });
});
