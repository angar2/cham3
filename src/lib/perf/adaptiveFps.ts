// 추론 루프 적응형 프레임레이트 — 저사양 graceful degradation (PRD 10.3)
// detect() 실측 소요시간을 EMA로 누적해, 처리 지연이 지속되면 추론 간격을 단계적으로 늘리고(fps↓)
// 여유가 생기면 복귀(fps↑)한다. 히스테리시스로 경계 떨림(상향↔하향 진동)을 막는다.

/** 추론 간격 단계(ms) — 30fps / 24fps / 20fps. 인덱스가 클수록 부하 경감(간격↑). */
export const FPS_INTERVALS = [33.34, 41.67, 50] as const;

export interface AdaptiveState {
  /** 현재 단계 인덱스 (0=30fps … 마지막=최저 fps). */
  level: number;
  /** 프레임 처리 소요시간 EMA(ms). */
  emaFrameMs: number;
}

/** 단계 인덱스를 유효 범위로 클램프. */
function clampLevel(level: number): number {
  if (level < 0) return 0;
  if (level > FPS_INTERVALS.length - 1) return FPS_INTERVALS.length - 1;
  return level;
}

/** 단계 인덱스 → 추론 간격(ms). 범위 밖이면 클램프. */
export function intervalForLevel(level: number): number {
  return FPS_INTERVALS[clampLevel(level)];
}

/** 초기 상태 — 최고 fps(30fps)에서 시작. */
export function createAdaptiveState(): AdaptiveState {
  return { level: 0, emaFrameMs: FPS_INTERVALS[0] };
}

/**
 * 프레임 처리 소요시간 관측 → 다음 적응 상태.
 * - EMA가 현재 간격의 1.3배를 넘으면(처리 지연 지속) 한 단계 하향(간격↑·fps↓).
 * - EMA가 현재 간격의 0.7배 미만이면(여유) 한 단계 상향(간격↓·fps↑).
 * 두 임계 사이(0.7~1.3배)에서는 단계 유지 — 히스테리시스.
 *
 * @param frameMs detect() 1회 실측 소요시간(ms)
 * @param alpha EMA 평활 계수(0~1, 클수록 최근값 민감)
 */
export function adapt(
  state: AdaptiveState,
  frameMs: number,
  alpha = 0.15
): AdaptiveState {
  const ema = state.emaFrameMs + alpha * (frameMs - state.emaFrameMs);
  const cur = intervalForLevel(state.level);
  let level = state.level;
  if (ema > cur * 1.3) {
    level = clampLevel(level + 1); // 부하 큼 → fps 낮춰 버팀
  } else if (ema < cur * 0.7) {
    level = clampLevel(level - 1); // 여유 → fps 복귀
  }
  return { level, emaFrameMs: ema };
}
