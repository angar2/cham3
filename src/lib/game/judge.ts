// 라운드 판정(모드 분리) + 결과 카피 — 순수 함수 (PRD 7.4/7.5)

import type { Dir } from '../design/dirs';
import type { Mode } from '../design/utils';

/** 라운드 결과 — 성공 / 방향 실패 / 모호한 입력(실패). */
export type Outcome = 'win' | 'lose' | 'ambiguous';

/**
 * 모드 분리 판정 (PRD 7.4). player가 null이면 ambiguous(입력 실패).
 * - 수비: player ≠ computer → win(회피), 같으면 lose(걸림)
 * - 공격: player == computer → win(명중), 다르면 lose(빗나감)
 * 정면(C)도 좌·우와 동등한 정식 선택지로 취급.
 */
export function judge(player: Dir | null, computer: Dir, mode: Mode): Outcome {
  if (player === null) {
    console.debug('[judge] player=ambiguous → ambiguous');
    return 'ambiguous';
  }
  const win = mode === 'defense' ? player !== computer : player === computer;
  const outcome: Outcome = win ? 'win' : 'lose';
  console.debug(
    `[judge] ${mode} player=${player} computer=${computer} → ${outcome}`
  );
  return outcome;
}

/** 성공 여부 — game 상태 적용(applyRoundResult)용 boolean. ambiguous/lose 모두 실패. */
export function isWin(outcome: Outcome): boolean {
  return outcome === 'win';
}

/** 인식 소실(무효)을 제외한 실제 목숨 차감 라운드인지 — void는 별도 처리. */
export function countsAsLife(outcome: Outcome): boolean {
  return outcome === 'lose' || outcome === 'ambiguous';
}

/** 모드 × 결과 한국어 카피 (PRD 7.5 매트릭스). */
export function outcomeCopy(mode: Mode, outcome: Outcome): string {
  if (outcome === 'win')
    return mode === 'attack' ? '맞혔다! 🎯' : '잘 피했다! 👏';
  if (outcome === 'lose')
    return mode === 'attack' ? '놓쳤다! 😖' : '걸렸다! 😵';
  // ambiguous — 모호한 입력
  return mode === 'attack' ? '손을 확실히 펴서! 😅' : '고개를 확실히! 😅';
}
