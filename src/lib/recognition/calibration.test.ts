// 보정·드리프트·민감도 단위테스트 (PRD S4·S4.1·S4.2)

import { describe, it, expect } from 'vitest';
import {
  sampleMean,
  autoThreshold,
  driftEma,
  sensitivityT,
} from './calibration';

describe('sampleMean', () => {
  it('샘플 평균', () => {
    expect(sampleMean([0.1, 0.2, 0.3])).toBeCloseTo(0.2, 6);
  });
  it('빈 배열 → 0', () => {
    expect(sampleMean([])).toBe(0);
  });
});

describe('autoThreshold', () => {
  it('흔들림 거의 없으면 기본 임계값 근처(하한 위)', () => {
    const t = autoThreshold([0.2, 0.2, 0.2]);
    expect(t).toBeGreaterThanOrEqual(0.05);
    expect(t).toBeLessThan(0.1);
  });
  it('흔들림이 클수록 T가 크다(단조) + 상한 클램프', () => {
    const small = autoThreshold([0.2, 0.21, 0.19, 0.2]);
    const large = autoThreshold([0.0, 0.4, -0.3, 0.5]);
    expect(large).toBeGreaterThan(small);
    expect(large).toBeLessThanOrEqual(0.25);
  });
});

describe('driftEma', () => {
  it('정상 관측 → 저속 EMA 반영', () => {
    // 0*(0.95) + 0.1*0.05 = 0.005
    expect(driftEma(0, 0.1, 0.05, 0.15)).toBeCloseTo(0.005, 6);
  });
  it('급변(jumpLimit 초과) → 무시(기준 그대로)', () => {
    expect(driftEma(0, 0.5, 0.05, 0.15)).toBe(0);
  });
  it('반복 적용 시 기준이 관측값으로 천천히 수렴', () => {
    let c = 0;
    for (let i = 0; i < 100; i++) c = driftEma(c, 0.1, 0.05, 0.15);
    expect(c).toBeGreaterThan(0.08);
    expect(c).toBeLessThanOrEqual(0.1);
  });
});

describe('sensitivityT', () => {
  it('중립(0) → 기본 T 유지', () => {
    expect(sensitivityT(0.1, 0)).toBeCloseTo(0.1, 6);
  });
  it('둔해요(음수) → T 낮춤(작은 움직임도 인식)', () => {
    expect(sensitivityT(0.1, -2)).toBeCloseTo(0.05, 6);
    expect(sensitivityT(0.1, -2)).toBeLessThan(sensitivityT(0.1, 0));
  });
  it('예민해요(양수) → T 높임(확실히 돌려야 인식)', () => {
    expect(sensitivityT(0.1, 2)).toBeCloseTo(0.15, 6);
    expect(sensitivityT(0.1, 2)).toBeGreaterThan(sensitivityT(0.1, 0));
  });
  it('범위 밖 step은 클램프', () => {
    expect(sensitivityT(0.1, -5)).toBeCloseTo(sensitivityT(0.1, -2), 6);
    expect(sensitivityT(0.1, 9)).toBeCloseTo(sensitivityT(0.1, 2), 6);
  });
});
