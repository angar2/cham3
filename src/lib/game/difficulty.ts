// 난이도 2축 — 박자 속도 + 판정 엄격도 점증 (순수 함수, PRD 7.3)

const BASE_INTERVAL = 620; // streak 0 박자 간격(ms)
const INTERVAL_STEP = 22; // streak당 단축(ms)
const MIN_INTERVAL = 360; // 박자 하한(ms)

const T_GAIN = 0.015; // streak당 임계값 상향 비율
const T_MAX_BOOST = 0.4; // 임계값 상향 상한(+40%)

/**
 * 축 1 — "참! 참!" 박자 간격. streak 오를수록 단축, 하한 360ms (PRD 7.3).
 * interval = max(360, 620 − streak×22).
 */
export function chantInterval(streak: number): number {
  const v = Math.max(MIN_INTERVAL, BASE_INTERVAL - streak * INTERVAL_STEP);
  console.debug(`[difficulty] chantInterval streak=${streak} → ${v}ms`);
  return v;
}

/**
 * 축 2 — 판정 엄격도. streak 오를수록 좌·우 임계값 T 상향(상한 +40%) (PRD 7.3).
 * T_effective = T_base × (1 + min(streak×0.015, 0.4)).
 * 입력 캡처 윈도(600ms)는 건드리지 않는다 — 난이도는 박자·엄격도로만.
 */
export function effectiveT(baseT: number, streak: number): number {
  const boost = Math.min(streak * T_GAIN, T_MAX_BOOST);
  const t = baseT * (1 + boost);
  console.debug(
    `[difficulty] effectiveT base=${baseT} streak=${streak} boost=${boost} → ${t.toFixed(4)}`
  );
  return t;
}
