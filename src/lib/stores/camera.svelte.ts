// 카메라·인식 런타임 store — 스트림 획득/생명주기 통합 (PRD 10.6). runes($state).

import { requestCamera, stopStream } from '../camera/stream';
import type { CameraErrorKind } from '../camera/errors';
import {
  detect,
  swapModel,
  disposeLandmarkers,
  preloadVision,
} from '../recognition/landmarker';
import { disposeSegmenter } from '../recognition/segmenter';
import { nextLoadStatus, type LoadStatus } from '../recognition/loadStatus';
import { faceYaw, classifyYaw } from '../recognition/yaw';
import { handDir } from '../recognition/handDir';
import { recentDir } from '../recognition/voting';
import {
  sampleMean,
  autoThreshold,
  driftEma,
} from '../recognition/calibration';
import { liveThreshold, type ThresholdInput } from '../game/threshold';
import type { Dir } from '../design/dirs';
import type { Mode } from '../design/utils';
import {
  createAdaptiveState,
  adapt,
  intervalForLevel,
  FPS_INTERVALS,
  type AdaptiveState,
} from '../perf/adaptiveFps';

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'error';

/** 손 방향 기본 임계값 H — 손 크기 정규화 기준, 보정 의존 낮음 (PRD 6.2). */
const HAND_BASE_H = 0.3;
/** 방향 링버퍼 길이(라이브 인디케이터용 최근 프레임). */
const DIR_BUFFER = 20;

class CameraStore {
  status = $state<CameraStatus>('idle');
  stream = $state<MediaStream | null>(null);
  errorKind = $state<CameraErrorKind | null>(null);
  paused = $state(false); // 탭 백그라운드 등 추론 일시정지 (PRD 10.6)
  mode = $state<Mode | null>(null); // 현재 인식 모드 (수비=얼굴 / 공격=손)
  landmarks = $state<{ x: number; y: number }[]>([]); // 최근 프레임 정규화 랜드마크
  detected = $state(false); // 얼굴/손 검출 여부 (인식 뱃지용)
  dir = $state<Dir | null>(null); // 실시간 감지 방향 (◀●▶ 인디케이터 — PRD 6.4)
  loadStatus = $state<LoadStatus>('idle'); // 인식 런타임 프리로드 상태 (랜딩)
  fpsLevel = $state(0); // 적응형 추론 단계(0=최고 fps ~ 최댓값=최저) — 배경 블러 저사양 폴백 판단용 (BL-004)

  // 보정 상태 (PRD S4) — 수비 yaw 0점 / 자동 임계값 / 민감도 단계
  calibCenter = $state(0); // 보정 정면 yaw(0점)
  baseFaceT = $state(0.08); // 수비 자동 임계값(보정 전 기본값)
  sensitivityStep = $state(0); // "둔해요/예민해요" 토글 단계 (−2~+2)

  // 비반응 런타임 핸들
  private videoEl: HTMLVideoElement | null = null;
  private rafId: number | null = null;
  private lastDetect = 0;
  private dirBuffer: (Dir | null)[] = []; // 최근 프레임 방향(라이브 집계)
  // 적응형 추론 간격 — 저사양 graceful degradation (PRD 10.3)
  private adaptive: AdaptiveState = createAdaptiveState();
  private detectInterval: number = FPS_INTERVALS[0];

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
    disposeSegmenter();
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
      if (now - this.lastDetect < this.detectInterval) return;
      this.lastDetect = now;
      const v = this.videoEl;
      if (this.paused || !this.mode || !v || v.readyState < 2) return;
      // detect 실측 소요 → 적응형 추론 간격 (저사양 시 fps 하향, PRD 10.3)
      const t0 = performance.now();
      const frame = detect(v, this.mode, now);
      const prevLevel = this.adaptive.level;
      this.adaptive = adapt(this.adaptive, performance.now() - t0);
      this.detectInterval = intervalForLevel(this.adaptive.level);
      if (this.adaptive.level !== prevLevel) {
        this.fpsLevel = this.adaptive.level; // 배경 블러 저사양 폴백 구독용 (BL-004)
        console.info(
          `[camera-store] fps 적응 단계 ${prevLevel}→${this.adaptive.level} (간격 ${this.detectInterval.toFixed(1)}ms)`
        );
      }
      this.detected = frame != null;
      this.landmarks = frame ? frame.points : [];
      // 모드별 방향 분류 → 링버퍼 → 라이브 최빈값 (PRD 6.1/6.2/6.4)
      this.dir = this.classifyAndVote(frame ? frame.points : null);
    };
    this.rafId = requestAnimationFrame(tick);
    console.info('[camera-store] 추론 루프 시작');
  }

  // 현재 임계값 산정 입력 — 라이브/캡처 판정이 동일 base·민감도를 공유(threshold.ts 단일 소스).
  // 모드별 base가 다른 스케일(수비 yaw T / 공격 손 H)이라 mode를 함께 노출한다.
  get thresholdInput(): ThresholdInput {
    return {
      mode: this.mode,
      baseFaceT: this.baseFaceT,
      handBaseH: HAND_BASE_H,
      step: this.sensitivityStep,
    };
  }

  // 프레임 랜드마크를 모드별로 분류하고 링버퍼에 누적해 라이브 방향을 집계한다.
  private classifyAndVote(
    points: { x: number; y: number }[] | null
  ): Dir | null {
    let d: Dir | null = null;
    if (points && this.mode) {
      const t = liveThreshold(this.thresholdInput);
      d =
        this.mode === 'defense'
          ? classifyYaw(faceYaw(points), this.calibCenter, t)
          : handDir(points, t);
    }
    this.dirBuffer.push(d);
    if (this.dirBuffer.length > DIR_BUFFER) this.dirBuffer.shift();
    return recentDir(this.dirBuffer);
  }

  // 보정: 정면 yaw 샘플 → 0점 + 자동 임계값 (PRD S4·S4.2). 보정 화면(S4)에서 호출.
  calibrate(yawSamples: number[]): void {
    this.calibCenter = sampleMean(yawSamples);
    this.baseFaceT = autoThreshold(yawSamples);
    console.info(
      `[camera-store] 보정 완료 center=${this.calibCenter.toFixed(4)} T=${this.baseFaceT.toFixed(4)}`
    );
  }

  // 정면 라운드 관측값으로 저속 드리프트 보정 (PRD S4.1). Stage 5 라운드 루프에서 호출.
  applyDrift(observedYaw: number): void {
    this.calibCenter = driftEma(this.calibCenter, observedYaw);
  }

  // 민감도 토글 단계 설정 (PRD S4.2 — UI는 Stage 8). 즉시 임계값 배율에 반영.
  setSensitivity(step: number): void {
    this.sensitivityStep = step;
    console.info(`[camera-store] 민감도 단계 ${step}`);
  }

  // 현재 프레임 yaw 샘플(보정 화면 샘플 수집용). 추론 루프가 갱신한 landmarks 재사용
  // (detectForVideo 중복 호출 회피 — timestamp 충돌 방지). 수비/미검출 아니면 null.
  sampleYaw(): number | null {
    if (
      this.mode !== 'defense' ||
      !this.detected ||
      this.landmarks.length === 0
    ) {
      return null;
    }
    return faceYaw(this.landmarks);
  }

  // 현재 프레임 모드별 방향 분류(임계값 주입) — CAPTURE 윈도 수집용 (난이도 effectiveT 적용).
  // 추론 루프가 갱신한 landmarks 재사용. 미검출/모델 미준비면 null.
  sampleDir(threshold: number): Dir | null {
    if (!this.detected || this.landmarks.length === 0 || !this.mode)
      return null;
    return this.mode === 'defense'
      ? classifyYaw(faceYaw(this.landmarks), this.calibCenter, threshold)
      : handDir(this.landmarks, threshold);
  }

  stopLoop(): void {
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.landmarks = [];
    this.detected = false;
    this.dir = null;
    this.dirBuffer = [];
    this.adaptive = createAdaptiveState();
    this.detectInterval = FPS_INTERVALS[0];
    this.fpsLevel = 0;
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
