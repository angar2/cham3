// 임계값 해석 단일 소스 단위테스트 — 모드별 base 분기 + 라이브/캡처 일원화 (TASK-009)

import { describe, it, expect } from 'vitest';
import {
  pickBaseThreshold,
  liveThreshold,
  captureThreshold,
  type ThresholdInput,
} from './threshold';

// 실제 store 기본값과 동일 — 수비 보정 T 0.08, 공격 손 H 0.3.
const FACE_T = 0.08;
const HAND_H = 0.3;

function input(over: Partial<ThresholdInput> = {}): ThresholdInput {
  return {
    mode: 'defense',
    baseFaceT: FACE_T,
    handBaseH: HAND_H,
    step: 0,
    ...over,
  };
}

describe('pickBaseThreshold — 모드별 base 분기 (TASK-009 버그 핵심)', () => {
  it('공격 모드 → 손 H(0.3) 사용', () => {
    expect(pickBaseThreshold(input({ mode: 'attack' }))).toBe(HAND_H);
  });
  it('수비 모드 → 얼굴 yaw T(0.08) 사용', () => {
    expect(pickBaseThreshold(input({ mode: 'defense' }))).toBe(FACE_T);
  });
  it('미설정(null) → 수비 base로 취급', () => {
    expect(pickBaseThreshold(input({ mode: null }))).toBe(FACE_T);
  });
  it('회귀 — 공격 모드가 얼굴 임계값(0.08)을 쓰지 않는다', () => {
    // 버그: 공격인데 baseFaceT를 H로 오용하면 0.08이 나옴 → 손 판정 임계 1/4로 붕괴.
    expect(pickBaseThreshold(input({ mode: 'attack' }))).not.toBe(FACE_T);
  });
});

describe('liveThreshold — base × 민감도 (boost 없음)', () => {
  it('공격·step 0 → 0.3', () => {
    expect(liveThreshold(input({ mode: 'attack' }))).toBeCloseTo(0.3, 6);
  });
  it('수비·step 0 → 0.08', () => {
    expect(liveThreshold(input({ mode: 'defense' }))).toBeCloseTo(0.08, 6);
  });
  it('민감도 반영 — 예민(+2)은 1.5배, 둔감(−2)은 0.5배', () => {
    expect(liveThreshold(input({ mode: 'attack', step: 2 }))).toBeCloseTo(
      0.45,
      6
    );
    expect(liveThreshold(input({ mode: 'attack', step: -2 }))).toBeCloseTo(
      0.15,
      6
    );
  });
});

describe('captureThreshold — 라이브 × streak boost (PRD 7.3)', () => {
  it('combo 0 → 라이브와 동일 (boost 없음)', () => {
    const i = input({ mode: 'attack' });
    expect(captureThreshold(i, 0)).toBeCloseTo(liveThreshold(i), 6);
  });
  it('combo>0 → 라이브 × (1+boost), 캡처가 더 엄격', () => {
    const i = input({ mode: 'attack' });
    // boost = min(10×0.015, 0.4) = 0.15 → 0.3 × 1.15 = 0.345
    expect(captureThreshold(i, 10)).toBeCloseTo(0.345, 6);
    expect(captureThreshold(i, 10)).toBeGreaterThan(liveThreshold(i));
  });
  it('회귀 — 공격 캡처 임계값이 손 H(0.3) 계열, 얼굴 0.08 계열 아님', () => {
    const cap = captureThreshold(input({ mode: 'attack' }), 0);
    expect(cap).toBeCloseTo(0.3, 6);
    expect(cap).toBeGreaterThan(0.2); // 0.08 계열이면 실패
  });
  it('민감도도 캡처에 반영 — 라이브/캡처 base 공유', () => {
    const i = input({ mode: 'attack', step: 2 });
    // 라이브 0.45 × boost(combo0 → 1) = 0.45
    expect(captureThreshold(i, 0)).toBeCloseTo(0.45, 6);
  });
});
