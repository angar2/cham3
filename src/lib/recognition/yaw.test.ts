// faceYaw / classifyYaw 합성 랜드마크 단위테스트 (PRD 6.1)

import { describe, it, expect } from 'vitest';
import { faceYaw, classifyYaw, FACE_IDX, type Pt } from './yaw';

// 얼굴 랜드마크 합성 — 필요한 3 인덱스만 채운 배열(나머지 0).
function makeFace(noseX: number, cheekLX = 0.4, cheekRX = 0.6): Pt[] {
  const pts: Pt[] = Array.from({ length: 455 }, () => ({ x: 0, y: 0 }));
  pts[FACE_IDX.noseTip] = { x: noseX, y: 0.5 };
  pts[FACE_IDX.cheekL] = { x: cheekLX, y: 0.5 };
  pts[FACE_IDX.cheekR] = { x: cheekRX, y: 0.5 };
  return pts;
}

describe('faceYaw', () => {
  it('코끝이 양볼 중앙이면 yaw ≈ 0 (정면)', () => {
    expect(faceYaw(makeFace(0.5))).toBeCloseTo(0, 5);
  });

  it('사용자 오른쪽으로 돌림(코끝 raw 왼쪽) → 양수 yaw', () => {
    // cheekCenter=0.5, nose=0.45 → (0.5-0.45)/0.2 = +0.25
    expect(faceYaw(makeFace(0.45))).toBeCloseTo(0.25, 5);
  });

  it('사용자 왼쪽으로 돌림(코끝 raw 오른쪽) → 음수 yaw', () => {
    expect(faceYaw(makeFace(0.55))).toBeCloseTo(-0.25, 5);
  });

  it('얼굴너비 0(비정상) → 0 안전 반환', () => {
    expect(faceYaw(makeFace(0.5, 0.5, 0.5))).toBe(0);
  });

  it('랜드마크 누락 → 0', () => {
    expect(faceYaw([])).toBe(0);
  });
});

describe('classifyYaw', () => {
  const T = 0.1;
  it('정면 — |Δ| ≤ T → C', () => {
    expect(classifyYaw(0, 0, T)).toBe('C');
    expect(classifyYaw(0.1, 0, T)).toBe('C'); // 경계는 정면
  });
  it('오른쪽 — Δ > T → R', () => {
    expect(classifyYaw(0.25, 0, T)).toBe('R');
  });
  it('왼쪽 — Δ < −T → L', () => {
    expect(classifyYaw(-0.25, 0, T)).toBe('L');
  });
  it('보정값 반영 — calibCenter 만큼 0점 이동', () => {
    // yaw=0.2, calib=0.2 → Δ=0 → C
    expect(classifyYaw(0.2, 0.2, T)).toBe('C');
    // yaw=0.05, calib=0.2 → Δ=-0.15 → L
    expect(classifyYaw(0.05, 0.2, T)).toBe('L');
  });
});
