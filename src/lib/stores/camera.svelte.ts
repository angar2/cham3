// 카메라·인식 런타임 store — 스트림 획득/생명주기 통합 (PRD 10.6). runes($state).

import { requestCamera, stopStream } from '../camera/stream';
import type { CameraErrorKind } from '../camera/errors';
import {
  detect,
  swapModel,
  disposeLandmarkers,
  preloadVision,
} from '../recognition/landmarker';
import { nextLoadStatus, type LoadStatus } from '../recognition/loadStatus';
import type { Mode } from '../design/utils';

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'error';

class CameraStore {
  status = $state<CameraStatus>('idle');
  stream = $state<MediaStream | null>(null);
  errorKind = $state<CameraErrorKind | null>(null);
  paused = $state(false); // 탭 백그라운드 등 추론 일시정지 (PRD 10.6)
  mode = $state<Mode | null>(null); // 현재 인식 모드 (수비=얼굴 / 공격=손)
  landmarks = $state<{ x: number; y: number }[]>([]); // 최근 프레임 정규화 랜드마크
  detected = $state(false); // 얼굴/손 검출 여부 (인식 뱃지용)
  loadStatus = $state<LoadStatus>('idle'); // 인식 런타임 프리로드 상태 (랜딩)

  // 비반응 런타임 핸들
  private videoEl: HTMLVideoElement | null = null;
  private rafId: number | null = null;
  private lastDetect = 0;

  // 스트림 시작. 이미 활성/요청 중이면 무시(중복 권한 팝업 방지).
  async start(): Promise<void> {
    if (this.status === 'active' || this.status === 'requesting') return;
    this.status = 'requesting';
    this.errorKind = null;
    const res = await requestCamera();
    if (res.ok) {
      this.stream = res.stream;
      this.status = 'active';
      console.info('[camera-store] active');
    } else {
      this.errorKind = res.kind;
      this.status = 'error';
      console.warn(`[camera-store] error: ${res.kind}`);
    }
  }

  // 스트림 정지 + 초기화 (S1 홈 복귀 절전). 추론 루프·모델도 해제.
  stop(): void {
    this.stopLoop();
    disposeLandmarkers();
    stopStream(this.stream);
    this.stream = null;
    this.status = 'idle';
    this.paused = false;
    console.info('[camera-store] stopped');
  }

  pauseInference(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  // 인식 런타임(WASM fileset) 프리로드. 랜딩 진입 시 호출. 실패 시 retry로 재시도 (PRD 5/S1).
  async preload(): Promise<void> {
    if (this.loadStatus === 'loading' || this.loadStatus === 'ready') return;
    this.loadStatus = nextLoadStatus(
      this.loadStatus,
      this.loadStatus === 'failed' ? 'retry' : 'start'
    );
    try {
      await preloadVision();
      this.loadStatus = nextLoadStatus(this.loadStatus, 'succeed');
      console.info('[camera-store] 프리로드 완료');
    } catch (e) {
      this.loadStatus = nextLoadStatus(this.loadStatus, 'fail');
      console.warn('[camera-store] 프리로드 실패', e);
    }
  }

  retry(): Promise<void> {
    return this.preload();
  }

  // CameraPanel이 마운트 시 video 요소 등록(추론 입력 소스).
  attachVideo(el: HTMLVideoElement | null): void {
    this.videoEl = el;
  }

  // 인식 모드 설정 + 필요한 모델 lazy-load/스왑 (PRD 6).
  async setMode(mode: Mode): Promise<void> {
    this.mode = mode;
    try {
      await swapModel(mode);
    } catch (e) {
      console.warn('[camera-store] 모델 스왑 실패', e);
    }
  }

  // requestAnimationFrame 추론 루프 시작 (30fps 캡 — PRD 6.3/10.3).
  startLoop(): void {
    if (this.rafId != null) return;
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (now - this.lastDetect < 33) return;
      this.lastDetect = now;
      const v = this.videoEl;
      if (this.paused || !this.mode || !v || v.readyState < 2) return;
      const frame = detect(v, this.mode, now);
      this.detected = frame != null;
      this.landmarks = frame ? frame.points : [];
    };
    this.rafId = requestAnimationFrame(tick);
    console.info('[camera-store] 추론 루프 시작');
  }

  stopLoop(): void {
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.landmarks = [];
    this.detected = false;
  }
}

export const camera = new CameraStore();

// 탭이 백그라운드로 가면 추론 일시정지, 복귀 시 재개 (PRD 10.6). 모듈 1회 등록.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) camera.pauseInference();
    else camera.resume();
  });
}
