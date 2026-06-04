// 게임 상태 전이 단위 테스트 — Vitest (승/패/연속/게임오버/신기록 매트릭스)
import { describe, it, expect } from 'vitest';
import {
  initialRun,
  applyRoundResult,
  isMilestone,
  START_LIVES,
} from './state';

describe('game/state', () => {
  it('initialRun: 목숨 3 + best 이어받기 + prevBest 스냅샷', () => {
    const s = initialRun(7);
    expect(s.lives).toBe(START_LIVES);
    expect(s.combo).toBe(0);
    expect(s.best).toBe(7);
    expect(s.prevBest).toBe(7);
    expect(s.gameOver).toBe(false);
  });

  it('승리 1회: combo·total +1, bestCombo 갱신', () => {
    const s = applyRoundResult(initialRun(0), true);
    expect(s.combo).toBe(1);
    expect(s.totalSuccess).toBe(1);
    expect(s.bestCombo).toBe(1);
    expect(s.best).toBe(1);
    expect(s.lives).toBe(3);
  });

  it('연속 3승: combo 3 + best=3', () => {
    let s = initialRun(0);
    s = applyRoundResult(s, true);
    s = applyRoundResult(s, true);
    s = applyRoundResult(s, true);
    expect(s.combo).toBe(3);
    expect(s.bestCombo).toBe(3);
    expect(s.best).toBe(3);
    expect(s.totalSuccess).toBe(3);
  });

  it('best는 기존값과 max — 콤보가 못 넘으면 유지', () => {
    let s = initialRun(10);
    s = applyRoundResult(s, true); // combo 1
    expect(s.best).toBe(10);
    expect(s.bestCombo).toBe(1);
  });

  it('패배: combo 0 + 목숨 차감', () => {
    let s = initialRun(0);
    s = applyRoundResult(s, true); // combo 1
    s = applyRoundResult(s, false);
    expect(s.combo).toBe(0);
    expect(s.lives).toBe(2);
    expect(s.gameOver).toBe(false);
  });

  it('3패: 목숨 0 → gameOver', () => {
    let s = initialRun(0);
    s = applyRoundResult(s, false);
    s = applyRoundResult(s, false);
    s = applyRoundResult(s, false);
    expect(s.lives).toBe(0);
    expect(s.gameOver).toBe(true);
  });

  it('신기록: prevBest 2를 bestCombo 5가 넘으면 isNewRecord true', () => {
    let s = initialRun(2);
    for (let i = 0; i < 5; i++) s = applyRoundResult(s, true); // bestCombo 5
    s = applyRoundResult(s, false); // 목숨 2
    s = applyRoundResult(s, false); // 목숨 1
    s = applyRoundResult(s, false); // 목숨 0 → gameOver
    expect(s.gameOver).toBe(true);
    expect(s.isNewRecord).toBe(true);
  });

  it('신기록 아님: prevBest 10을 bestCombo 3이 못 넘으면 false', () => {
    let s = initialRun(10);
    for (let i = 0; i < 3; i++) s = applyRoundResult(s, true); // bestCombo 3
    s = applyRoundResult(s, false);
    s = applyRoundResult(s, false);
    s = applyRoundResult(s, false); // gameOver
    expect(s.gameOver).toBe(true);
    expect(s.isNewRecord).toBe(false);
  });

  it('isMilestone: 5의 배수만 true (0 제외)', () => {
    expect(isMilestone(0)).toBe(false);
    expect(isMilestone(5)).toBe(true);
    expect(isMilestone(7)).toBe(false);
    expect(isMilestone(10)).toBe(true);
  });
});
