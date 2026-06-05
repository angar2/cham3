// 라운드 상태머신 전이 단위테스트 (PRD 11)

import { describe, it, expect } from 'vitest';
import { nextRoundState, type RoundState } from './roundMachine';

describe('정상 라운드 루프', () => {
  it('IDLE→CALIBRATING→ROUND_READY→CHANT→REVEAL→CAPTURE→JUDGE→RESULT_WIN→ROUND_GAP→ROUND_READY', () => {
    let s: RoundState = 'IDLE';
    s = nextRoundState(s, 'start');
    expect(s).toBe('CALIBRATING');
    s = nextRoundState(s, 'calibrated');
    expect(s).toBe('ROUND_READY');
    s = nextRoundState(s, 'ready');
    expect(s).toBe('CHANT');
    s = nextRoundState(s, 'chantDone');
    expect(s).toBe('REVEAL');
    s = nextRoundState(s, 'revealDone');
    expect(s).toBe('CAPTURE');
    s = nextRoundState(s, 'captureDone');
    expect(s).toBe('JUDGE');
    s = nextRoundState(s, 'judgedWin');
    expect(s).toBe('RESULT_WIN');
    s = nextRoundState(s, 'resultDone', { lives: 3 });
    expect(s).toBe('ROUND_GAP');
    s = nextRoundState(s, 'gapResume');
    expect(s).toBe('ROUND_READY');
  });
});

describe('패배 → 목숨 분기', () => {
  it('lives>0 → ROUND_GAP', () => {
    expect(nextRoundState('RESULT_LOSE', 'resultDone', { lives: 2 })).toBe(
      'ROUND_GAP'
    );
  });
  it('lives==0 → GAME_OVER', () => {
    expect(nextRoundState('RESULT_LOSE', 'resultDone', { lives: 0 })).toBe(
      'GAME_OVER'
    );
  });
  it('JUDGE judgedLose → RESULT_LOSE', () => {
    expect(nextRoundState('JUDGE', 'judgedLose')).toBe('RESULT_LOSE');
  });
});

describe('무효(ROUND_VOID)', () => {
  it('JUDGE judgedVoid → ROUND_VOID', () => {
    expect(nextRoundState('JUDGE', 'judgedVoid')).toBe('ROUND_VOID');
  });
  it('3회 이내 voidRestart → ROUND_READY', () => {
    expect(nextRoundState('ROUND_VOID', 'voidRestart')).toBe('ROUND_READY');
  });
  it('3회 초과 voidExceeded → PAUSED_NO_TARGET', () => {
    expect(nextRoundState('ROUND_VOID', 'voidExceeded')).toBe(
      'PAUSED_NO_TARGET'
    );
  });
});

describe('특수 전이 — 타깃 소실/복귀', () => {
  it('CHANT 중 targetLost → PAUSED_NO_TARGET', () => {
    expect(nextRoundState('CHANT', 'targetLost')).toBe('PAUSED_NO_TARGET');
  });
  it('CAPTURE 중 targetLost → no-op(윈도가 무효 처리)', () => {
    expect(nextRoundState('CAPTURE', 'targetLost')).toBe('CAPTURE');
  });
  it('PAUSED targetBack → prevState 복귀', () => {
    expect(
      nextRoundState('PAUSED_NO_TARGET', 'targetBack', {
        lives: 3,
        prevState: 'CHANT',
      })
    ).toBe('CHANT');
  });
  it('PAUSED targetBack — prevState 없으면 ROUND_READY', () => {
    expect(nextRoundState('PAUSED_NO_TARGET', 'targetBack', { lives: 3 })).toBe(
      'ROUND_READY'
    );
  });
});

describe('글로벌 전이', () => {
  it('어느 상태든 recalibrate → CALIBRATING', () => {
    expect(nextRoundState('CHANT', 'recalibrate')).toBe('CALIBRATING');
    expect(nextRoundState('ROUND_GAP', 'recalibrate')).toBe('CALIBRATING');
  });
  it('어느 상태든 exit → IDLE', () => {
    expect(nextRoundState('CAPTURE', 'exit')).toBe('IDLE');
    expect(nextRoundState('GAME_OVER', 'exit')).toBe('IDLE');
  });
});

describe('미정의 전이는 no-op', () => {
  it('ROUND_READY + chantDone → ROUND_READY 유지', () => {
    expect(nextRoundState('ROUND_READY', 'chantDone')).toBe('ROUND_READY');
  });
  it('GAME_OVER는 흡수 상태', () => {
    expect(nextRoundState('GAME_OVER', 'ready')).toBe('GAME_OVER');
  });
});
