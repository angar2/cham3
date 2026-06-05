// 카메라 에러 분류/카피 단위테스트 — error.name 4분기 + 폴백 검증

import { describe, it, expect } from 'vitest';
import {
  classifyCameraError,
  cameraErrorMessage,
  type CameraErrorKind,
} from './errors';

describe('classifyCameraError', () => {
  it('권한 거부 계열 → denied', () => {
    expect(classifyCameraError('NotAllowedError')).toBe('denied');
    expect(classifyCameraError('SecurityError')).toBe('denied');
  });
  it('장치 없음 계열 → no_device', () => {
    expect(classifyCameraError('NotFoundError')).toBe('no_device');
    expect(classifyCameraError('DevicesNotFoundError')).toBe('no_device');
  });
  it('점유 계열 → busy', () => {
    expect(classifyCameraError('NotReadableError')).toBe('busy');
    expect(classifyCameraError('AbortError')).toBe('busy');
    expect(classifyCameraError('TrackStartError')).toBe('busy');
  });
  it('미지원 계열 → unsupported', () => {
    expect(classifyCameraError('TypeError')).toBe('unsupported');
    expect(classifyCameraError('NotSupportedError')).toBe('unsupported');
  });
  it('알 수 없는 이름 → unknown', () => {
    expect(classifyCameraError('SomeWeirdError')).toBe('unknown');
    expect(classifyCameraError('')).toBe('unknown');
  });
});

describe('cameraErrorMessage', () => {
  const kinds: CameraErrorKind[] = [
    'denied',
    'no_device',
    'busy',
    'unsupported',
    'unknown',
  ];
  it('모든 kind에 비어있지 않은 카피를 반환', () => {
    for (const k of kinds) {
      const msg = cameraErrorMessage(k);
      expect(msg.length).toBeGreaterThan(0);
    }
  });
  it('unsupported 카피는 https/localhost 안내를 포함', () => {
    expect(cameraErrorMessage('unsupported')).toMatch(/https|localhost/);
  });
});
