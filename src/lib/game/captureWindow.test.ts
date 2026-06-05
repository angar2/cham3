// 캡처 윈도 집계 단위테스트 (PRD 6.3/7.4.1)

import { describe, it, expect } from 'vitest';
import { summarizeCapture } from './captureWindow';
import type { Dir } from '../design/dirs';

describe('summarizeCapture', () => {
  it('미검출 과반 → void(목숨 차감 X)', () => {
    expect(summarizeCapture([null, null, null, 'R'])).toEqual({
      outcome: 'void',
    });
  });

  it('빈 윈도 → void', () => {
    expect(summarizeCapture([])).toEqual({ outcome: 'void' });
  });

  it('명확한 방향 → dir', () => {
    expect(summarizeCapture(['R', 'R', 'R', 'C'])).toEqual({
      outcome: 'dir',
      dir: 'R',
    });
  });

  it('좌·우 혼재 동률 → ambiguous', () => {
    // L,R 각 1 + null 1(미검출 과반 아님: 1/3) → majority 동률 → null → ambiguous
    expect(summarizeCapture(['L', 'R', null], { lateWeight: 1 })).toEqual({
      outcome: 'ambiguous',
    });
  });

  it('미검출 절반(과반 아님)은 void 아님 — 나머지로 판정', () => {
    // null 2 / 4 = 정확히 절반(과반 X) → 나머지 R,R → dir R
    expect(summarizeCapture([null, 'R', null, 'R'])).toEqual({
      outcome: 'dir',
      dir: 'R',
    });
  });

  it('후반 가중 반영 — 초반 다수 뒤집힘', () => {
    const frames: (Dir | null)[] = ['L', 'L', 'L', 'L', 'R', 'R', 'R'];
    expect(summarizeCapture(frames)).toEqual({ outcome: 'dir', dir: 'R' });
  });
});
