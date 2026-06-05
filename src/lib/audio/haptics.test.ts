// 햅틱 분기 단위테스트 (PRD 8.6)

import { describe, it, expect, vi } from 'vitest';
import { hapticPattern, canVibrate, fireHaptic } from './haptics';

describe('hapticPattern', () => {
  it('win → 20(짧게)', () => {
    expect(hapticPattern('win')).toBe(20);
  });
  it('lose → [40,30,40](두 번)', () => {
    expect(hapticPattern('lose')).toEqual([40, 30, 40]);
  });
});

describe('canVibrate', () => {
  it('vibrate 함수 있으면 true', () => {
    expect(canVibrate({ vibrate: () => true })).toBe(true);
  });
  it('미지원(vibrate 없음/undefined) → false', () => {
    expect(canVibrate({})).toBe(false);
    expect(canVibrate(undefined)).toBe(false);
  });
});

describe('fireHaptic', () => {
  it('지원 + enabled → vibrate 호출 + true', () => {
    const vibrate = vi.fn(() => true);
    const ok = fireHaptic('win', { enabled: true, nav: { vibrate } });
    expect(ok).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(20);
  });

  it('enabled false → no-op(false)', () => {
    const vibrate = vi.fn(() => true);
    expect(fireHaptic('lose', { enabled: false, nav: { vibrate } })).toBe(
      false
    );
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('미지원(vibrate 없음) → no-op(false)', () => {
    expect(fireHaptic('win', { enabled: true, nav: {} })).toBe(false);
  });

  it('lose 패턴 전달', () => {
    const vibrate = vi.fn(() => true);
    fireHaptic('lose', { enabled: true, nav: { vibrate } });
    expect(vibrate).toHaveBeenCalledWith([40, 30, 40]);
  });
});
