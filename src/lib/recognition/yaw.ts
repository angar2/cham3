// 얼굴 랜드마크 → 고개 yaw(좌우 단일 축) 근사 + 좌/정면/우 분류 (PRD 6.1)

import type { Dir } from '../design/dirs';
import { mirroredDx, horizontalDir } from '../camera/coords';

/** MediaPipe Face Landmarker(468점) 인덱스 — yaw 근사에 쓰는 3점. */
export const FACE_IDX = {
  noseTip: 1, // 코 끝
  cheekL: 234, // 왼 볼(피사체 기준)
  cheekR: 454, // 오른 볼
} as const;

export interface Pt {
  x: number;
  y: number;
}

/**
 * 고개 yaw 근사 (PRD 6.1). 거울 좌표 부호 일치 — 사용자가 자기 오른쪽으로 돌리면 양수.
 * yaw ≈ mirroredDx(양볼 중앙, 코끝) / 얼굴너비.
 * 코끝이 거울상 오른쪽(=사용자 오른쪽)으로 갈수록 양수.
 * @returns yaw 근사값(정규화). 얼굴너비 0(비정상) 시 0.
 */
export function faceYaw(points: Pt[]): number {
  const nose = points[FACE_IDX.noseTip];
  const cl = points[FACE_IDX.cheekL];
  const cr = points[FACE_IDX.cheekR];
  if (!nose || !cl || !cr) return 0;
  const faceWidth = Math.abs(cl.x - cr.x);
  if (faceWidth < 1e-6) return 0;
  const cheekCenterX = (cl.x + cr.x) / 2;
  // mirroredDx(ref=양볼중앙, point=코끝) = (양볼중앙 - 코끝). 사용자 오른쪽→코끝 raw 작음→양수.
  const dx = mirroredDx(cheekCenterX, nose.x);
  const yaw = dx / faceWidth;
  console.debug(
    `[yaw] faceYaw=${yaw.toFixed(3)} (faceWidth=${faceWidth.toFixed(3)})`
  );
  return yaw;
}

/**
 * Δyaw(yaw − 보정 정면값)를 좌/정면/우로 분류 (PRD 6.1 3-상태 규칙).
 * @param yaw faceYaw 결과
 * @param calibCenter 보정 정면 yaw(0점). 미보정 시 0.
 * @param threshold 좌우 임계값 T(양수).
 */
export function classifyYaw(
  yaw: number,
  calibCenter: number,
  threshold: number
): Dir {
  const delta = yaw - calibCenter;
  const dir = horizontalDir(delta, threshold);
  console.debug(
    `[yaw] classifyYaw Δ=${delta.toFixed(3)} T=${threshold} → ${dir}`
  );
  return dir;
}
