// 카메라 스트림 획득/정지 — getUserMedia 래핑 + 에러 분류 (PRD 10.6 / 12)

import { classifyCameraError, type CameraErrorKind } from './errors';

export type CameraResult =
  | { ok: true; stream: MediaStream }
  | { ok: false; kind: CameraErrorKind };

/**
 * 전면 카메라 스트림을 요청한다. 미지원 환경/거부/장치없음/점유를 kind로 분류해 반환.
 * 영상만 사용(audio: false) — 프라이버시(PRD 10.5).
 */
export async function requestCamera(): Promise<CameraResult> {
  if (!navigator.mediaDevices?.getUserMedia) {
    console.warn('[camera] getUserMedia 미지원 환경 (file:// 등)');
    return { ok: false, kind: 'unsupported' };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: false,
    });
    console.info('[camera] 스트림 획득 성공');
    return { ok: true, stream };
  } catch (e) {
    const name =
      e instanceof DOMException ? e.name : ((e as Error)?.name ?? '');
    const kind = classifyCameraError(name);
    console.warn(`[camera] 스트림 실패: ${name} → ${kind}`);
    return { ok: false, kind };
  }
}

/** 스트림의 모든 트랙을 정지한다 (절전 — PRD 10.6 S1 정지). */
export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((t) => t.stop());
}
