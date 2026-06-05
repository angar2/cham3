// 적응형 프레임레이트 단위테스트 — graceful degradation (PRD 10.3)

import { describe, it, expect } from 'vitest';
import {
  FPS_INTERVALS,
  createAdaptiveState,
  intervalForLevel,
  adapt,
} from './adaptiveFps';

describe('createAdaptiveState', () => {
  it('최고 fps(level 0)에서 시작', () => {
    const s = createAdaptiveState();
    expect(s.level).toBe(0);
    expect(s.emaFrameMs).toBe(FPS_INTERVALS[0]);
  });
});

describe('intervalForLevel', () => {
  it('레벨 → 간격 매핑', () => {
    expect(intervalForLevel(0)).toBe(FPS_INTERVALS[0]);
    expect(intervalForLevel(1)).toBe(FPS_INTERVALS[1]);
    expect(intervalForLevel(2)).toBe(FPS_INTERVALS[2]);
  });
  it('범위 밖 클램프', () => {
    expect(intervalForLevel(-3)).toBe(FPS_INTERVALS[0]);
    expect(intervalForLevel(99)).toBe(FPS_INTERVALS[FPS_INTERVALS.length - 1]);
  });
});

describe('adapt', () => {
  it('처리 지연 지속 → 단계 하향(간격↑·fps↓)', () => {
    let s = createAdaptiveState();
    // 무거운 프레임(80ms) 반복 → EMA 상승 → level 단계적 상향
    for (let i = 0; i < 60; i++) s = adapt(s, 80);
    expect(s.level).toBeGreaterThan(0);
    expect(intervalForLevel(s.level)).toBeGreaterThan(FPS_INTERVALS[0]);
  });

  it('최저 단계에서 더 내려가지 않음(클램프)', () => {
    let s = createAdaptiveState();
    for (let i = 0; i < 200; i++) s = adapt(s, 200);
    expect(s.level).toBe(FPS_INTERVALS.length - 1);
  });

  it('여유 회복 → 단계 상향(간격↓·fps↑) 후 최고 단계 복귀', () => {
    // 먼저 부하로 최저 단계까지 내림
    let s = createAdaptiveState();
    for (let i = 0; i < 200; i++) s = adapt(s, 200);
    expect(s.level).toBe(FPS_INTERVALS.length - 1);
    // 가벼운 프레임(5ms) 반복 → 복귀
    for (let i = 0; i < 200; i++) s = adapt(s, 5);
    expect(s.level).toBe(0);
  });

  it('히스테리시스 — 목표 부근(35ms)에서는 단계 유지', () => {
    let s = createAdaptiveState();
    // 33.34*1.3=43.3 이하 & 33.34*0.7=23.3 이상 → 유지
    for (let i = 0; i < 50; i++) s = adapt(s, 35);
    expect(s.level).toBe(0);
  });

  it('EMA는 관측값으로 점근(평활)', () => {
    const s0 = createAdaptiveState();
    const s1 = adapt(s0, 100, 0.5);
    // 33.34 + 0.5*(100-33.34) = 66.67
    expect(s1.emaFrameMs).toBeCloseTo(66.67, 1);
  });
});
