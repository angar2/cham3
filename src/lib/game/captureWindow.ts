// 600ms 캡처 윈도 프레임 → 최종 입력/무효/모호 판정 (PRD 6.3/7.4.1)

import type { Dir } from '../design/dirs';
import { majority, type VoteOpts } from '../recognition/voting';

/** 캡처 결과 — 방향 확정 / 인식 소실 무효 / 모호한 입력. */
export type CaptureOutcome =
  | { outcome: 'dir'; dir: Dir }
  | { outcome: 'void' } // 미검출 과반 — 목숨 차감 X, 재시작
  | { outcome: 'ambiguous' }; // 좌·우·정면 불명확 — 입력 실패

/**
 * 윈도 프레임 시퀀스 집계 (PRD 7.4.1).
 * - null(미검출) 프레임이 과반(>50%)이면 void(인식 소실 → 무효).
 * - 그 외엔 voting.majority(후반 가중)로 최종 방향. null 결과(동률/모호)면 ambiguous.
 * @param frames 프레임별 방향(미검출은 null).
 */
export function summarizeCapture(
  frames: (Dir | null)[],
  opts?: VoteOpts
): CaptureOutcome {
  const n = frames.length;
  if (n === 0) {
    console.debug('[capture] 빈 윈도 → void');
    return { outcome: 'void' };
  }
  const missing = frames.filter((f) => f === null).length;
  if (missing > n / 2) {
    console.debug(`[capture] 미검출 과반 ${missing}/${n} → void`);
    return { outcome: 'void' };
  }
  const d = majority(frames, opts);
  if (d === null) {
    console.debug(`[capture] majority null(혼재/모호) → ambiguous`);
    return { outcome: 'ambiguous' };
  }
  console.debug(`[capture] → dir ${d}`);
  return { outcome: 'dir', dir: d };
}
