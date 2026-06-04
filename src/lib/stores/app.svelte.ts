// 앱 라우팅·모드·설정 runes store — cham-app screen/modal/mode/settings 이식
import { loadSettings, saveSettings, type Settings } from './storage';
import type { Mode } from '../design/utils';

export type Screen =
  | 'landing'
  | 'permission'
  | 'denied'
  | 'mode'
  | 'calibrate'
  | 'play'
  | 'over';

export type ModalKind = 'help' | 'settings' | 'pause' | null;

class AppStore {
  screen = $state<Screen>('landing');
  modal = $state<ModalKind>(null);
  mode = $state<Mode | null>(null);
  settings = $state<Settings>(loadSettings(localStorage));

  go(screen: Screen) {
    this.screen = screen;
  }

  openModal(modal: ModalKind) {
    this.modal = modal;
  }

  closeModal() {
    this.modal = null;
  }

  setMode(mode: Mode | null) {
    this.mode = mode;
  }

  // 설정 부분 갱신 + 즉시 영속
  updateSettings(patch: Partial<Settings>) {
    this.settings = { ...this.settings, ...patch };
    saveSettings(localStorage, this.settings);
  }
}

export const app = new AppStore();
