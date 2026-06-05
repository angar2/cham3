// 라운드 상태 → 캐릭터 클립 매핑 (순수 함수, PRD 8.7) — 에셋 교체 경계
// 외부 에셋 미납품: 본 매핑이 "어떤 클립을 재생할지" 결정. 에셋 도착 시 클립 이름에 실 애니 연결.

import type { RoundState } from '../game/roundMachine';
import type { Dir } from '../design/dirs';

/** 캐릭터 클립 — idle / 박자 잽 / 좌·정면·우 결정 (PRD 8.1/8.2/8.7). */
export type Clip = 'idle' | 'beat' | 'decide_L' | 'decide_C' | 'decide_R';

/** 결정(컴퓨터 방향 공개) 단계 — decide 클립 재생 구간. */
const DECIDE_STATES: ReadonlySet<RoundState> = new Set<RoundState>([
  'REVEAL',
  'CAPTURE',
  'JUDGE',
  'RESULT_WIN',
  'RESULT_LOSE',
]);

/**
 * 라운드 상태 + 컴퓨터 방향 + 박자 → 재생할 클립 (PRD 8.7).
 * - CHANT(박자 중, beat>0) → 'beat'(까딱/잽)
 * - REVEAL~RESULT → 'decide_'+방향 (컴퓨터 선택 공개·유지)
 * - 그 외(IDLE/READY/GAP/VOID/PAUSED) + win/lose 전용 클립 없음 → 'idle' 폴백
 */
export function clipForState(state: RoundState, dir: Dir, beat: number): Clip {
  let clip: Clip;
  if (state === 'CHANT' && beat > 0) {
    clip = 'beat';
  } else if (DECIDE_STATES.has(state)) {
    clip = `decide_${dir}` as Clip;
  } else {
    clip = 'idle'; // win/lose 반응 클립 미존재 → idle 폴백 (PRD 8.7)
  }
  console.debug(`[clipMap] state=${state} dir=${dir} beat=${beat} → ${clip}`);
  return clip;
}
