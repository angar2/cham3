// 인식 런타임 프리로드 상태 전이 reducer — 순수 함수 (PRD 5/S1)

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'failed';
export type LoadEvent = 'start' | 'succeed' | 'fail' | 'retry';

/**
 * 프리로드 상태 전이. 비정상 이벤트(현 상태에서 불가능한 전이)는 현 상태를 유지한다.
 * idle --start--> loading --succeed--> ready
 *                 loading --fail--> failed --retry--> loading
 */
export function nextLoadStatus(cur: LoadStatus, ev: LoadEvent): LoadStatus {
  switch (ev) {
    case 'start':
      return cur === 'idle' ? 'loading' : cur;
    case 'succeed':
      return cur === 'loading' ? 'ready' : cur;
    case 'fail':
      return cur === 'loading' ? 'failed' : cur;
    case 'retry':
      return cur === 'failed' ? 'loading' : cur;
  }
}
