// Dir 프레임 시퀀스 → majority voting(후반 가중) + 빈/동률/모호 → null (PRD 6.3)

import type { Dir } from '../design/dirs';

export interface VoteOpts {
  /** 후반 가중 시작 비율(0~1). 기본 0.58 ≈ 마지막 350/600ms. 이 비율 이상 프레임에 가중. */
  lateFrom?: number;
  /** 후반 프레임 가중치. 기본 2. */
  lateWeight?: number;
}

/**
 * 프레임별 분류 결과를 가중 최빈값으로 집계 (PRD 6.3).
 * - null(미검출/모호) 프레임은 가중 0(집계 제외).
 * - 윈도 후반부(lateFrom 이상 위치)에 가중치를 둬 고개/손 안정화 뒤를 본다.
 * - 유효 프레임 0 / 최고 가중 동률 → null(판정 불가 = ambiguous 신호).
 */
export function majority(
  frames: (Dir | null)[],
  opts: VoteOpts = {}
): Dir | null {
  const lateFrom = opts.lateFrom ?? 0.58;
  const lateWeight = opts.lateWeight ?? 2;
  const n = frames.length;
  if (n === 0) return null;

  const w: Record<Dir, number> = { L: 0, C: 0, R: 0 };
  let valid = 0;
  for (let i = 0; i < n; i++) {
    const d = frames[i];
    if (d == null) continue;
    const ratio = n > 1 ? i / (n - 1) : 0;
    w[d] += ratio >= lateFrom ? lateWeight : 1;
    valid += 1;
  }
  if (valid === 0) {
    console.debug('[voting] 유효 프레임 0 → null');
    return null;
  }

  let best: Dir | null = null;
  let bestW = -1;
  let tie = false;
  for (const d of ['L', 'C', 'R'] as Dir[]) {
    if (w[d] > bestW) {
      bestW = w[d];
      best = d;
      tie = false;
    } else if (w[d] === bestW) {
      tie = true;
    }
  }
  const result = tie ? null : best;
  console.debug(
    `[voting] majority L=${w.L} C=${w.C} R=${w.R} valid=${valid} → ${result ?? 'null'}`
  );
  return result;
}

/**
 * 라이브 인디케이터용 경량 집계 — 최근 n프레임 단순 최빈값(후반 가중 없음).
 * 상시 실시간 피드백(PRD 6.4)용. 유효 0 / 동률 → null.
 */
export function recentDir(frames: (Dir | null)[], n = 8): Dir | null {
  const slice = frames.slice(-n);
  return majority(slice, { lateFrom: 1, lateWeight: 1 }); // 후반 가중 사실상 무효(전부 가중 1)
}
