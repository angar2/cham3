// MediaPipe ImageSegmenter(셀피 세그멘테이션) lazy-load + 추론 래퍼 — 배경 블러용 인물/배경 마스크 (BL-004)

import { ImageSegmenter } from '@mediapipe/tasks-vision';
import { preloadVision } from './landmarker';

const SEG_MODEL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

let segmenter: ImageSegmenter | null = null;

/** 인물 confidence 마스크(0~1) — 값이 높을수록 전경(사람). landmarker와 좌표/스케일 무관(자체 해상도). */
export interface SegMask {
  data: Float32Array; // 길이 width*height, 전경(인물) 확률
  width: number;
  height: number;
}

/** ImageSegmenter 확보(lazy). WASM fileset은 landmarker preloadVision 재사용 — 1회 캐시. */
export async function ensureSegmenter(): Promise<ImageSegmenter> {
  const fs = await preloadVision();
  if (!segmenter) {
    segmenter = await ImageSegmenter.createFromOptions(fs, {
      baseOptions: { modelAssetPath: SEG_MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
    console.info('[segmenter] ImageSegmenter 생성');
  }
  return segmenter;
}

/**
 * 비디오 프레임 1장 세그멘테이션(VIDEO 모드 — 동기). 미준비/마스크 부재 시 null.
 * MPMask는 Task 콜백 밖 수명 문제를 피해 즉시 Float32Array 복사본으로 떠낸다.
 */
export function segment(
  video: HTMLVideoElement,
  timestampMs: number
): SegMask | null {
  if (!segmenter) return null;
  const r = segmenter.segmentForVideo(video, timestampMs);
  const mask = r.confidenceMasks?.[0];
  if (!mask) return null;
  const src = mask.getAsFloat32Array();
  return {
    data: new Float32Array(src),
    width: mask.width,
    height: mask.height,
  };
}

/** 세그멘테이션 모델 해제 (스트림 종료/홈 복귀 시). */
export function disposeSegmenter(): void {
  segmenter?.close();
  segmenter = null;
}
