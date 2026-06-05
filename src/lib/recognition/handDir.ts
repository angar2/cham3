// 손 랜드마크 → 편 손 수평 방향 + 손 펴짐 확인 → 좌/정면/우 또는 모호(null) (PRD 6.2)

import type { Dir } from '../design/dirs';
import { mirroredDx, horizontalDir } from '../camera/coords';
import type { Pt } from './yaw';

/** MediaPipe Hand Landmarker(21점) 인덱스. 엄지 제외 4손가락 TIP/MCP + 손목. */
export const HAND_IDX = {
  wrist: 0,
  middleMcp: 9, // 손 크기 정규화 기준
  // 검지/중지/약지/새끼 [TIP, MCP]
  fingers: [
    [8, 5],
    [12, 9],
    [16, 13],
    [20, 17],
  ] as const,
} as const;

/** 두 점 사이 2D 거리. */
function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * 손 펴짐 확인 (PRD 6.2) — 각 손가락 TIP이 해당 MCP보다 손목에서 멀면 "폄".
 * 엄지 제외 4손가락 중 3개 이상 폄이면 펴진 손으로 본다(약지·새끼는 잘 안 펴지는 점 감안).
 * 주먹/접힌 손(TIP이 MCP 근처·안쪽)은 false → 호출부에서 모호 처리.
 */
export function isHandOpen(points: Pt[]): boolean {
  const wrist = points[HAND_IDX.wrist];
  if (!wrist) return false;
  let open = 0;
  for (const [tip, mcp] of HAND_IDX.fingers) {
    const t = points[tip];
    const m = points[mcp];
    if (!t || !m) continue;
    if (dist(t, wrist) > dist(m, wrist)) open += 1;
  }
  console.debug(`[handDir] isHandOpen openCount=${open}/4`);
  return open >= 3;
}

/**
 * 편 손 방향 분류 (PRD 6.2). 펴지지 않은 손은 null(모호 → ambiguous/no_hand).
 * 거울 좌표 부호 일치 — 손이 사용자 오른쪽을 향하면 R.
 * @param threshold 손 크기로 정규화한 좌우 임계값 H(양수).
 */
export function handDir(points: Pt[], threshold: number): Dir | null {
  if (!isHandOpen(points)) {
    console.debug('[handDir] 손 미펴짐 → null(모호)');
    return null;
  }
  const wrist = points[HAND_IDX.wrist];
  const mmcp = points[HAND_IDX.middleMcp];
  if (!wrist || !mmcp) return null;
  const handSize = dist(wrist, mmcp);
  if (handSize < 1e-6) return null;

  // 펼친 손가락 끝 평균 위치(검지8·중지12·약지16·새끼20, 엄지 제외).
  const tips = HAND_IDX.fingers
    .map(([tip]) => points[tip])
    .filter((p): p is Pt => !!p);
  if (tips.length === 0) return null;
  const tipsAvgX = tips.reduce((s, p) => s + p.x, 0) / tips.length;

  // mirroredDx(ref=손목, point=손끝평균) = (손목 - 손끝). 사용자 오른쪽→손끝 raw 작음→양수.
  const dxNorm = mirroredDx(wrist.x, tipsAvgX) / handSize;
  const dir = horizontalDir(dxNorm, threshold);
  console.debug(
    `[handDir] dxNorm=${dxNorm.toFixed(3)} H=${threshold} → ${dir}`
  );
  return dir;
}
