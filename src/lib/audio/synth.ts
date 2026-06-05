// Web Audio 합성음 — 외부 음원 파일 0, oscillator + envelope (PRD 8.6)

export type SoundKind = 'beat' | 'accent' | 'win' | 'lose' | 'milestone';

interface ToneStep {
  freq: number; // 주파수(Hz)
  dur: number; // 길이(s)
  type: OscillatorType;
  delay?: number; // 시작 지연(s) — 시퀀스용
  gain?: number; // 피크 게인(0~1)
}

/** 사운드별 톤 시퀀스 정의 (PRD 8.6). */
const SOUND_DEFS: Record<SoundKind, ToneStep[]> = {
  // 참! 박자 — 짧은 중음 비트
  beat: [{ freq: 440, dur: 0.07, type: 'square', gain: 0.18 }],
  // 참!! 강조 — 살짝 높은 강조음
  accent: [{ freq: 660, dur: 0.12, type: 'square', gain: 0.24 }],
  // 성공 — 밝은 상승 2음
  win: [
    { freq: 523, dur: 0.1, type: 'triangle', gain: 0.22 },
    { freq: 784, dur: 0.16, type: 'triangle', gain: 0.22, delay: 0.09 },
  ],
  // 실패 — 둔탁한 하강
  lose: [{ freq: 196, dur: 0.26, type: 'sawtooth', gain: 0.2 }],
  // 콤보 마일스톤 — 반짝 고음 2음
  milestone: [
    { freq: 988, dur: 0.08, type: 'triangle', gain: 0.2 },
    { freq: 1319, dur: 0.14, type: 'triangle', gain: 0.2, delay: 0.07 },
  ],
};

/**
 * 한 톤 스텝을 ctx에 스케줄(oscillator + gain envelope). 노드는 종료 시 자동 정리.
 */
function scheduleTone(
  ctx: AudioContext,
  step: ToneStep,
  startAt: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const peak = step.gain ?? 0.2;
  const t0 = startAt + (step.delay ?? 0);
  osc.type = step.type;
  osc.frequency.setValueAtTime(step.freq, t0);
  // attack(5ms) → decay to 0 (envelope)
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + step.dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + step.dur + 0.02);
}

/** 사운드 종류를 ctx에 재생 (현재 시각 기준). */
export function playSound(ctx: AudioContext, kind: SoundKind): void {
  const now = ctx.currentTime;
  for (const step of SOUND_DEFS[kind]) {
    scheduleTone(ctx, step, now);
  }
  console.debug(`[synth] play ${kind} (${SOUND_DEFS[kind].length} tone)`);
}

/** 정의된 사운드 종류 목록(테스트·검증용). */
export function soundKinds(): SoundKind[] {
  return Object.keys(SOUND_DEFS) as SoundKind[];
}
