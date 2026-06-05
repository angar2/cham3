// 난이도 2축 단위테스트 (PRD 7.3)

import { describe, it, expect } from 'vitest';
import { chantInterval, effectiveT } from './difficulty';

describe('chantInterval', () => {
  it('streak 0 → 620ms', () => {
    expect(chantInterval(0)).toBe(620);
  });
  it('streak 1 → 598ms (620−22)', () => {
    expect(chantInterval(1)).toBe(598);
  });
  it('streak 클수록 단축 + 360ms 하한 클램프', () => {
    // 620−22×12 = 356 → 하한 360
    expect(chantInterval(12)).toBe(360);
    expect(chantInterval(100)).toBe(360);
  });
  it('단조 감소(하한 전까지)', () => {
    expect(chantInterval(2)).toBeLessThan(chantInterval(1));
  });
});

describe('effectiveT', () => {
  const base = 0.1;
  it('streak 0 → base 그대로', () => {
    expect(effectiveT(base, 0)).toBeCloseTo(0.1, 6);
  });
  it('streak 따라 상향', () => {
    // 0.1 × (1 + 10×0.015) = 0.1 × 1.15 = 0.115
    expect(effectiveT(base, 10)).toBeCloseTo(0.115, 6);
  });
  it('상한 +40% 클램프', () => {
    // boost min(streak×0.015, 0.4) → 큰 streak는 0.4 → 0.1×1.4
    expect(effectiveT(base, 100)).toBeCloseTo(0.14, 6);
    expect(effectiveT(base, 1000)).toBeCloseTo(0.14, 6);
  });
  it('단조 증가(상한 전까지)', () => {
    expect(effectiveT(base, 5)).toBeGreaterThan(effectiveT(base, 0));
  });
});
