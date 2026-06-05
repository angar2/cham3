// 좌우 판정 임계값 해석 — 모드별 base × 민감도 × streak boost. 라이브/캡처 단일 소스 (PRD 6.1/6.2/7.3/S4.2)

import type { Mode } from '../design/utils';
import { sensitivityT } from '../recognition/calibration';
import { effectiveT } from './difficulty';

/** 임계값 산정 입력 — 모드 + 모드별 base + 민감도 단계. */
export interface ThresholdInput {
  /** 현재 인식 모드. 미설정(null)이면 수비 base로 취급(라이브에서 어차피 미분류). */
  mode: Mode | null;
  /** 수비 base — 보정 자동 산정 yaw 임계값 T. */
  baseFaceT: number;
  /** 공격 base — 손 크기 정규화 임계값 H. */
  handBaseH: number;
  /** 민감도 단계(−2 둔해요 … +2 예민해요). */
  step: number;
}

/**
 * 모드별 base 임계값 선택 (PRD 6.1/6.2).
 * 수비=yaw 임계값 T, 공격=손 임계값 H. 스케일이 다른 별개 값이므로 모드로 분기.
 * — 이 분기 누락이 공격 모드가 얼굴 임계값(≈0.08)을 손 H로 오용한 TASK-009 버그의 핵심.
 */
export function pickBaseThreshold(i: ThresholdInput): number {
  return i.mode === 'attack' ? i.handBaseH : i.baseFaceT;
}

/**
 * 라이브 인디케이터용 임계값 — 모드별 base × 민감도 (PRD 6.4/S4.2). streak boost 없음.
 */
export function liveThreshold(i: ThresholdInput): number {
  return sensitivityT(pickBaseThreshold(i), i.step);
}

/**
 * 캡처 판정용 임계값 — 라이브 임계값 × streak boost(난이도 엄격도, PRD 7.3).
 * combo=0이면 라이브와 동일. 라이브와 동일 base·민감도를 공유해 화면 표시와 판정이 어긋나지 않게 한다.
 */
export function captureThreshold(i: ThresholdInput, combo: number): number {
  return effectiveT(liveThreshold(i), combo);
}
