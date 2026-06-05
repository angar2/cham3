// MediaPipe Face/Hand Landmarker lazy-load + 모드 스왑 + 추론 래퍼 (PRD 6 / 10.1)

import {
  FilesetResolver,
  FaceLandmarker,
  HandLandmarker,
} from '@mediapipe/tasks-vision';
import type { Mode } from '../design/utils';

const VERSION = '0.10.35';
const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;
const FACE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const HAND_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

type Fileset = Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>;

let fileset: Fileset | null = null;
let faceLm: FaceLandmarker | null = null;
let handLm: HandLandmarker | null = null;

/** 인식 런타임(WASM fileset) 프리로드 — 랜딩에서 미리 호출 (PRD 5/S1). 1회 캐시. */
export async function preloadVision(): Promise<Fileset> {
  if (!fileset) {
    console.info('[landmarker] WASM fileset 로딩…');
    fileset = await FilesetResolver.forVisionTasks(WASM_URL);
    console.info('[landmarker] WASM fileset 준비 완료');
  }
  return fileset;
}

async function ensureFace(): Promise<FaceLandmarker> {
  const fs = await preloadVision();
  if (!faceLm) {
    faceLm = await FaceLandmarker.createFromOptions(fs, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numFaces: 1,
    });
    console.info('[landmarker] FaceLandmarker 생성');
  }
  return faceLm;
}

async function ensureHand(): Promise<HandLandmarker> {
  const fs = await preloadVision();
  if (!handLm) {
    handLm = await HandLandmarker.createFromOptions(fs, {
      baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numHands: 1,
    });
    console.info('[landmarker] HandLandmarker 생성');
  }
  return handLm;
}

export interface LandmarkFrame {
  mode: Mode;
  /** 정규화 좌표(0~1) 점들. 수비=얼굴 메쉬, 공격=손 21점. 단일 대상(첫 얼굴/손). */
  points: { x: number; y: number }[];
}

/**
 * 모드에 필요한 모델만 확보하고 반대 모드 모델은 정리한다(스왑 — PRD 6.4).
 * 수비=Face, 공격=Hand.
 */
export async function swapModel(mode: Mode): Promise<void> {
  if (mode === 'defense') {
    await ensureFace();
    if (handLm) {
      handLm.close();
      handLm = null;
      console.info('[landmarker] Hand 모델 해제(스왑)');
    }
  } else {
    await ensureHand();
    if (faceLm) {
      faceLm.close();
      faceLm = null;
      console.info('[landmarker] Face 모델 해제(스왑)');
    }
  }
}

/** 비디오 프레임 1장 추론(VIDEO 모드 — 동기). 미검출/모델 미준비 시 null. */
export function detect(
  video: HTMLVideoElement,
  mode: Mode,
  timestampMs: number
): LandmarkFrame | null {
  if (mode === 'defense') {
    if (!faceLm) return null;
    const r = faceLm.detectForVideo(video, timestampMs);
    const lm = r.faceLandmarks?.[0];
    if (!lm) return null;
    return { mode, points: lm.map((p) => ({ x: p.x, y: p.y })) };
  }
  if (!handLm) return null;
  const r = handLm.detectForVideo(video, timestampMs);
  const lm = r.landmarks?.[0];
  if (!lm) return null;
  return { mode, points: lm.map((p) => ({ x: p.x, y: p.y })) };
}

/** 모든 모델 해제 (게임 종료/홈 복귀 시). */
export function disposeLandmarkers(): void {
  faceLm?.close();
  handLm?.close();
  faceLm = null;
  handLm = null;
}
