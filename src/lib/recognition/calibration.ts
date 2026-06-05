// 보정 정면 샘플 평균 / 드리프트 EMA / 자동 임계값 / 민감도 토글 매핑 (PRD S4·S4.1·S4.2)

/** 자동 임계값 산정 상수 — yaw 스케일((코-양볼)/얼굴너비, 대략 ±0.3) 기준. */
const T_BASE = 0.06; // 흔들림 0일 때 기본 임계값
const T_GAIN = 2; // 흔들림(표준편차) 반영 계수
const T_MIN = 0.05;
const T_MAX = 0.25;

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** 정면 샘플 평균 → 기준값(0점). 빈 배열은 0 (PRD S4). */
export function sampleMean(samples: number[]): number {
  if (samples.length === 0) return 0;
  const mean = samples.reduce((s, v) => s + v, 0) / samples.length;
  console.debug(`[calib] sampleMean=${mean.toFixed(4)} (n=${samples.length})`);
  return mean;
}

/** 샘플 표준편차(모표준편차). 1개 이하면 0. */
function stdDev(samples: number[]): number {
  if (samples.length < 2) return 0;
  const m = sampleMean(samples);
  const variance =
    samples.reduce((s, v) => s + (v - m) ** 2, 0) / samples.length;
  return Math.sqrt(variance);
}

/**
 * 보정 정면 흔들림 폭(표준편차) → 자동 임계값 T 산정 (PRD S4.2).
 * 흔들림이 클수록 T를 키워 오인식을 막고, 안정적일수록 T를 낮춰 민감하게. 하한/상한 클램프.
 */
export function autoThreshold(samples: number[]): number {
  const sd = stdDev(samples);
  const t = clamp(T_BASE + sd * T_GAIN, T_MIN, T_MAX);
  console.debug(
    `[calib] autoThreshold sd=${sd.toFixed(4)} → T=${t.toFixed(4)}`
  );
  return t;
}

/**
 * 정면 라운드 관측값으로 기준 정면값을 저속 EMA 갱신 (PRD S4.1 드리프트 보정).
 * 급격한 변화(|관측−기준| > jumpLimit)는 무시(기준 그대로 반환) — 안전장치.
 * @param alpha EMA 반영 비율(기본 0.05, 저속).
 * @param jumpLimit 급변 무시 임계.
 */
export function driftEma(
  calibCenter: number,
  observedYaw: number,
  alpha = 0.05,
  jumpLimit = 0.15
): number {
  if (Math.abs(observedYaw - calibCenter) > jumpLimit) {
    console.debug(
      `[calib] driftEma 급변 무시 (obs=${observedYaw.toFixed(3)} center=${calibCenter.toFixed(3)})`
    );
    return calibCenter;
  }
  const next = calibCenter * (1 - alpha) + observedYaw * alpha;
  console.debug(
    `[calib] driftEma ${calibCenter.toFixed(4)} → ${next.toFixed(4)}`
  );
  return next;
}

/** 민감도 토글 단계 범위 (−2 둔해요 … +2 예민해요). */
export const SENSITIVITY_MIN = -2;
export const SENSITIVITY_MAX = 2;

/**
 * "둔해요/예민해요" 토글 단계를 임계값 T 배율로 매핑 (PRD S4.2).
 * step 음수(둔해요) → T 낮춤(작은 움직임도 인식). step 양수(예민해요) → T 높임(확실히 돌려야 인식).
 * @param step −2~+2 (범위 밖은 클램프).
 */
export function sensitivityT(baseT: number, step: number): number {
  const s = clamp(step, SENSITIVITY_MIN, SENSITIVITY_MAX);
  const factor = 1 + s * 0.25; // step −2→0.5배, 0→1배, +2→1.5배
  const t = baseT * factor;
  console.debug(
    `[calib] sensitivityT step=${s} factor=${factor} → T=${t.toFixed(4)}`
  );
  return t;
}
