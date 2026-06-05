// 프리로드 상태 전이 reducer 단위테스트

import { describe, it, expect } from 'vitest';
import { nextLoadStatus } from './loadStatus';

describe('nextLoadStatus — 정상 전이', () => {
  it('idle → (start) → loading', () => {
    expect(nextLoadStatus('idle', 'start')).toBe('loading');
  });
  it('loading → (succeed) → ready', () => {
    expect(nextLoadStatus('loading', 'succeed')).toBe('ready');
  });
  it('loading → (fail) → failed', () => {
    expect(nextLoadStatus('loading', 'fail')).toBe('failed');
  });
  it('failed → (retry) → loading', () => {
    expect(nextLoadStatus('failed', 'retry')).toBe('loading');
  });
  it('전체 실패→재시도→성공 경로', () => {
    let s = nextLoadStatus('idle', 'start'); // loading
    s = nextLoadStatus(s, 'fail'); // failed
    s = nextLoadStatus(s, 'retry'); // loading
    s = nextLoadStatus(s, 'succeed'); // ready
    expect(s).toBe('ready');
  });
});

describe('nextLoadStatus — 비정상 이벤트는 현 상태 유지', () => {
  it('ready에서 어떤 이벤트도 ready 유지', () => {
    expect(nextLoadStatus('ready', 'start')).toBe('ready');
    expect(nextLoadStatus('ready', 'fail')).toBe('ready');
    expect(nextLoadStatus('ready', 'retry')).toBe('ready');
  });
  it('idle에서 succeed/fail/retry는 무시', () => {
    expect(nextLoadStatus('idle', 'succeed')).toBe('idle');
    expect(nextLoadStatus('idle', 'fail')).toBe('idle');
    expect(nextLoadStatus('idle', 'retry')).toBe('idle');
  });
  it('loading에서 start/retry는 무시(중복 시작 방지)', () => {
    expect(nextLoadStatus('loading', 'start')).toBe('loading');
    expect(nextLoadStatus('loading', 'retry')).toBe('loading');
  });
  it('failed에서 start/succeed는 무시', () => {
    expect(nextLoadStatus('failed', 'start')).toBe('failed');
    expect(nextLoadStatus('failed', 'succeed')).toBe('failed');
  });
});
