// 거울 카메라 좌표계 유틸 — 정규화 x 반전 + 수평 방향 부호 일치 (PRD 10.4 / 6.2)

import type { Dir } from '../design/dirs';

/**
 * 정규화 x(0~1)를 거울 좌표로 반전한다.
 * MediaPipe 추론 입력은 비반전 raw 프레임(0 = 카메라 왼쪽)이지만,
 * 화면은 거울(scaleX(-1)) 표시이므로 사용자 직관과 맞추려면 x를 반전한다.
 * 사용자가 자기 오른쪽으로 움직이면(카메라 왼쪽 = raw x 작음) 거울값은 커진다(화면 오른쪽).
 */
export function mirrorNormX(x: number): number {
  return 1 - x;
}

/**
 * 거울 좌표계 기준 수평 변위. 양수 = 대상이 기준보다 화면 오른쪽(= 사용자 오른쪽).
 * raw 정규화 x를 입력으로 받아 내부에서 반전 후 차이를 낸다.
 * mirror(point) - mirror(ref) = (1-point) - (1-ref) = ref - point.
 * @param refRawX  기준점 raw x (손목 / 얼굴 중심)
 * @param pointRawX 대상점 raw x (펼친 손끝 평균 / 코 끝)
 */
export function mirroredDx(refRawX: number, pointRawX: number): number {
  return mirrorNormX(pointRawX) - mirrorNormX(refRawX);
}

/**
 * 거울 좌표 수평 변위를 좌/정면/우 3택으로 분류 (PRD 6.2).
 * 양수 변위(화면 오른쪽 = 사용자 오른쪽)가 'R'이 되도록 부호를 영상 반전과 일치시킨다.
 * @param dx 거울 좌표 수평 변위 (mirroredDx 결과)
 * @param threshold 좌우 인정 임계값 (양수). 절댓값이 임계 이하면 정면.
 */
export function horizontalDir(dx: number, threshold: number): Dir {
  if (dx > threshold) return 'R';
  if (dx < -threshold) return 'L';
  return 'C';
}
