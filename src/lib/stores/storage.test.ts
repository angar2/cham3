// 영속 저장 래퍼 단위 테스트 — Vitest (in-memory Storage mock 주입)
import { describe, it, expect } from 'vitest';
import {
  loadBest,
  saveBest,
  loadSettings,
  saveSettings,
  DEFAULT_SETTINGS,
} from './storage';

// node 환경 — localStorage 부재. Storage 인터페이스를 충족하는 in-memory mock.
function memStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    key: (i: number) => Array.from(m.keys())[i] ?? null,
    removeItem: (k: string) => void m.delete(k),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
  };
}

describe('stores/storage', () => {
  it('loadBest: 빈 저장소는 0', () => {
    expect(loadBest(memStorage())).toBe(0);
  });

  it('saveBest → loadBest 라운드트립', () => {
    const s = memStorage();
    saveBest(s, 42);
    expect(loadBest(s)).toBe(42);
  });

  it('loadBest: 숫자 아닌 값은 0으로 폴백', () => {
    const s = memStorage();
    s.setItem('cham3.best', 'NaN');
    expect(loadBest(s)).toBe(0);
  });

  it('loadSettings: 빈 저장소는 기본값', () => {
    expect(loadSettings(memStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('saveSettings → loadSettings 라운드트립', () => {
    const s = memStorage();
    const next = {
      mute: true,
      vibrate: false,
      sensitivity: 'keen' as const,
      showLandmarks: true,
      showBackgroundBlur: true,
    };
    saveSettings(s, next);
    expect(loadSettings(s)).toEqual(next);
  });

  it('loadSettings: 부분 저장값은 기본값과 병합', () => {
    const s = memStorage();
    s.setItem('cham3.settings', JSON.stringify({ mute: true }));
    const r = loadSettings(s);
    expect(r.mute).toBe(true);
    expect(r.vibrate).toBe(DEFAULT_SETTINGS.vibrate);
    expect(r.sensitivity).toBe(DEFAULT_SETTINGS.sensitivity);
  });

  it('loadSettings: 깨진 JSON은 기본값 폴백', () => {
    const s = memStorage();
    s.setItem('cham3.settings', '{not valid json');
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS);
  });

  it('showBackgroundBlur: 기본값 false', () => {
    expect(DEFAULT_SETTINGS.showBackgroundBlur).toBe(false);
    expect(loadSettings(memStorage()).showBackgroundBlur).toBe(false);
  });

  it('showBackgroundBlur: 누락된 기존 저장값은 false로 병합', () => {
    const s = memStorage();
    // BL-004 이전 버전 사용자 — showBackgroundBlur 키 없음
    s.setItem(
      'cham3.settings',
      JSON.stringify({ mute: true, showLandmarks: true })
    );
    const r = loadSettings(s);
    expect(r.showBackgroundBlur).toBe(false);
    expect(r.showLandmarks).toBe(true);
  });
});
