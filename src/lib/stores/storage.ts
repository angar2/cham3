// 영속 저장 래퍼 — best 점수 / 설정의 localStorage 직렬화 (Storage 주입 패턴, 단위테스트 가능)
// cham-app LS_BEST/LS_SET 이식.

export type Sensitivity = 'dull' | 'normal' | 'keen';

export interface Settings {
  mute: boolean;
  vibrate: boolean;
  sensitivity: Sensitivity;
  showLandmarks: boolean; // 게임 화면 라이브 랜드마크 오버레이 표시 여부 (기본 off)
  showBackgroundBlur: boolean; // 게임 화면 배경 블러(셀피 세그멘테이션) 표시 여부 (기본 off)
}

const LS_BEST = 'cham3.best';
const LS_SET = 'cham3.settings';

export const DEFAULT_SETTINGS: Settings = {
  mute: false,
  vibrate: true,
  sensitivity: 'normal',
  showLandmarks: false,
  showBackgroundBlur: false,
};

export function loadBest(storage: Storage): number {
  return parseInt(storage.getItem(LS_BEST) || '0', 10) || 0;
}

export function saveBest(storage: Storage, value: number): void {
  storage.setItem(LS_BEST, String(value));
}

export function loadSettings(storage: Storage): Settings {
  try {
    const raw = storage.getItem(LS_SET);
    return {
      ...DEFAULT_SETTINGS,
      ...(raw ? (JSON.parse(raw) as Partial<Settings>) : {}),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage: Storage, settings: Settings): void {
  storage.setItem(LS_SET, JSON.stringify(settings));
}
