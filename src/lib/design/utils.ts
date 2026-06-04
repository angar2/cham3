// 디자인 파생 유틸 — 모드 색 / 방향 회전·이동 / 결과 카피 (순수 함수, cham-shared 이식)
import type { Dir } from './dirs';

export type Mode = 'attack' | 'defense';
export type RoundResult = 'win' | 'lose' | null;

// 모드별 강조 색 (CSS 변수 — 컴포넌트에서 style:--mode-color 주입)
export function modeColor(mode: Mode): string {
  return mode === 'attack' ? 'var(--c-coral)' : 'var(--c-cyan)';
}

// 캐릭터 방향 회전(도) — 좌 -22 / 정면 0 / 우 22
export function dirRotate(dir: Dir): number {
  return dir === 'L' ? -22 : dir === 'R' ? 22 : 0;
}

// 피사체 가로 이동(%) — 좌 -12 / 정면 0 / 우 12
export function dirShift(dir: Dir): number {
  return dir === 'L' ? -12 : dir === 'R' ? 12 : 0;
}

// 라운드 결과 문구 (모드 × 승패)
export function resultCopy(mode: Mode, result: RoundResult): string {
  if (result === 'win') return mode === 'attack' ? '맞혔다!' : '잘 피했다!';
  if (result === 'lose') return mode === 'attack' ? '놓쳤다!' : '걸렸다!';
  return '';
}
