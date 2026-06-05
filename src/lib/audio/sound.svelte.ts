// 사운드 런타임 store — AudioContext lazy + 첫 탭 활성화 + 음소거 (PRD 8.6). runes($state).

import { playSound, type SoundKind } from './synth';

class SoundStore {
  muted = $state(false); // 음소거(settings.mute 연동, 세션 유지)

  private ctx: AudioContext | null = null;
  private unsupported = false;

  // 첫 사용자 제스처(Landing "시작하기")에서 호출 — 자동재생 정책 회피 (PRD 8.6).
  activate(): void {
    if (this.unsupported) return;
    if (!this.ctx) {
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AC) {
          this.unsupported = true;
          console.warn('[sound] AudioContext 미지원 — 무음 폴백');
          return;
        }
        this.ctx = new AC();
      } catch (e) {
        this.unsupported = true;
        console.warn('[sound] AudioContext 생성 실패 — 무음 폴백', e);
        return;
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    console.info('[sound] activate (state=' + this.ctx.state + ')');
  }

  // 사운드 재생 — 음소거/미활성/미지원이면 no-op (PRD 8.6).
  play(kind: SoundKind): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') {
      console.debug(
        `[sound] skip ${kind} (muted=${this.muted} ctx=${this.ctx?.state ?? 'none'})`
      );
      return;
    }
    try {
      playSound(this.ctx, kind);
    } catch (e) {
      console.warn('[sound] play 실패', e);
    }
  }

  setMute(m: boolean): void {
    this.muted = m;
    console.info(`[sound] mute=${m}`);
  }
}

export const sound = new SoundStore();
