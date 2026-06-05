// 거울 좌표계 유틸 단위테스트 — 부호 일치(사용자 오른쪽 → R) 검증

import { describe, it, expect } from 'vitest';
import { mirrorNormX, mirroredDx, horizontalDir } from './coords';

describe('mirrorNormX', () => {
  it('정규화 x를 1 기준으로 반전한다', () => {
    expect(mirrorNormX(0.2)).toBeCloseTo(0.8);
    expect(mirrorNormX(0.5)).toBeCloseTo(0.5);
    expect(mirrorNormX(0.8)).toBeCloseTo(0.2);
  });
});

describe('mirroredDx', () => {
  it('대상이 기준보다 사용자 오른쪽(raw x 작음)이면 양수', () => {
    // 손끝이 사용자 오른쪽 = 카메라 왼쪽 = raw x 작음(0.2), 손목 중앙(0.5)
    expect(mirroredDx(0.5, 0.2)).toBeGreaterThan(0);
  });
  it('대상이 기준보다 사용자 왼쪽(raw x 큼)이면 음수', () => {
    expect(mirroredDx(0.5, 0.8)).toBeLessThan(0);
  });
  it('기준과 대상이 같으면 0', () => {
    expect(mirroredDx(0.5, 0.5)).toBeCloseTo(0);
  });
});

describe('horizontalDir', () => {
  const T = 0.1;
  it('사용자 오른쪽 변위 → R', () => {
    // raw: 손끝 0.2(사용자 오른쪽), 손목 0.5 → dx +0.3
    expect(horizontalDir(mirroredDx(0.5, 0.2), T)).toBe('R');
  });
  it('사용자 왼쪽 변위 → L', () => {
    expect(horizontalDir(mirroredDx(0.5, 0.8), T)).toBe('L');
  });
  it('임계 안이면 정면 C', () => {
    expect(horizontalDir(mirroredDx(0.5, 0.46), T)).toBe('C');
    expect(horizontalDir(0, T)).toBe('C');
  });
  it('임계 경계는 정면(초과만 좌우)', () => {
    expect(horizontalDir(T, T)).toBe('C');
    expect(horizontalDir(-T, T)).toBe('C');
    expect(horizontalDir(T + 0.001, T)).toBe('R');
  });
});
