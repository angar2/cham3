// 모바일 햅틱 — 성공/실패 진동 패턴 + 미지원/off 안전 분기 (PRD 8.6)

/** vibrate 가능한 최소 navigator 형태(테스트 주입용). */
export interface VibrateNav {
  vibrate?: (pattern: number | number[]) => boolean;
}

/** 결과별 진동 패턴 — 성공 짧게, 실패 두 번(PRD 8.6). */
export function hapticPattern(outcome: 'win' | 'lose'): number | number[] {
  return outcome === 'win' ? 20 : [40, 30, 40];
}

/** navigator가 vibrate 지원하는지(PC는 미지원 → false). */
export function canVibrate(nav: VibrateNav | undefined): boolean {
  return !!nav && typeof nav.vibrate === 'function';
}

/**
 * 햅틱 발동 (PRD 8.6). enabled(settings.vibrate) false 또는 미지원이면 no-op.
 * @returns 실제 발동했으면 true, 스킵이면 false.
 */
export function fireHaptic(
  outcome: 'win' | 'lose',
  opts: { enabled: boolean; nav?: VibrateNav }
): boolean {
  const nav =
    opts.nav ??
    (typeof navigator !== 'undefined' ? (navigator as VibrateNav) : undefined);
  if (!opts.enabled || !canVibrate(nav)) {
    console.debug(
      `[haptics] skip (enabled=${opts.enabled} canVibrate=${canVibrate(nav)})`
    );
    return false;
  }
  nav!.vibrate!(hapticPattern(outcome));
  console.debug(`[haptics] fire ${outcome}`);
  return true;
}
