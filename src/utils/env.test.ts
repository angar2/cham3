// 환경 체크 유틸(env.ts) 단위 테스트 — Vitest
import { describe, it, expect } from 'vitest';
import { isSupportedProtocol, isFileProtocol, checkEnvironment } from './env';

describe('env 유틸', () => {
  it('https / http 는 지원 프로토콜', () => {
    expect(isSupportedProtocol('https:')).toBe(true);
    expect(isSupportedProtocol('http:')).toBe(true);
  });

  it('file: 는 미지원 + file 판별 true', () => {
    expect(isSupportedProtocol('file:')).toBe(false);
    expect(isFileProtocol('file:')).toBe(true);
    expect(isFileProtocol('https:')).toBe(false);
  });

  it('checkEnvironment: file:// 면 ok=false + 경고에 file:// 포함', () => {
    const r = checkEnvironment({ protocol: 'file:' } as Location);
    expect(r.ok).toBe(false);
    expect(r.warning).toContain('file://');
  });

  it('checkEnvironment: https 면 ok=true + 경고 없음', () => {
    const r = checkEnvironment({ protocol: 'https:' } as Location);
    expect(r.ok).toBe(true);
    expect(r.warning).toBeNull();
  });

  it('checkEnvironment: http(localhost) 면 ok=true', () => {
    const r = checkEnvironment({ protocol: 'http:' } as Location);
    expect(r.ok).toBe(true);
  });
});
