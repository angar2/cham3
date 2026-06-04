// 게임 상태 전이 순수 로직 — cham-app onRoundEnd 이식 (목숨/콤보/최고기록/게임오버)
// 표현·영속과 분리된 순수 함수. store(game.svelte.ts)가 이를 위임 호출한다.

export interface GameState {
  lives: number; // 남은 목숨 (시작 3)
  combo: number; // 현재 연속 성공
  best: number; // 전체 최고 콤보 (영속 — localStorage 동기화)
  totalSuccess: number; // 이번 런 총 성공 수
  bestCombo: number; // 이번 런 최고 콤보
  prevBest: number; // 런 시작 시점 best 스냅샷 (신기록 판정용)
  isNewRecord: boolean; // 게임오버 시 신기록 여부
  gameOver: boolean; // 목숨 0 도달
}

export const START_LIVES = 3;

// 새 런 초기 상태 — 직전 best를 이어받아 신기록 기준으로 스냅샷
export function initialRun(best: number): GameState {
  return {
    lives: START_LIVES,
    combo: 0,
    best,
    totalSuccess: 0,
    bestCombo: 0,
    prevBest: best,
    isNewRecord: false,
    gameOver: false,
  };
}

// 한 라운드 결과 적용 — won이면 콤보/성공 누적, 아니면 목숨 차감 + 게임오버 판정
export function applyRoundResult(s: GameState, won: boolean): GameState {
  if (won) {
    const combo = s.combo + 1;
    const totalSuccess = s.totalSuccess + 1;
    const bestCombo = Math.max(s.bestCombo, combo);
    const best = Math.max(s.best, combo);
    return { ...s, combo, totalSuccess, bestCombo, best };
  }
  const combo = 0;
  const lives = Math.max(0, s.lives - 1);
  const gameOver = lives <= 0;
  // 신기록: 이번 런 최고 콤보가 런 시작 시점 best를 넘었을 때만
  const isNewRecord = gameOver
    ? s.bestCombo > s.prevBest && s.bestCombo > 0
    : s.isNewRecord;
  return { ...s, combo, lives, gameOver, isNewRecord };
}

// 콤보 마일스톤(5의 배수) 여부 — 성공 직후 연출 트리거용
export function isMilestone(combo: number): boolean {
  return combo > 0 && combo % 5 === 0;
}
