// 실행 환경(프로토콜) 안전성 판별 유틸 — file:// 직접 열기 시 카메라 차단 대비 (PRD 10.7)

/** https / http(localhost 포함)는 getUserMedia 사용 가능한 프로토콜 */
export function isSupportedProtocol(protocol: string): boolean {
  return protocol === 'https:' || protocol === 'http:';
}

/** file:// 로 직접 연 경우 — 카메라·WASM이 동작하지 않는다 */
export function isFileProtocol(protocol: string): boolean {
  return protocol === 'file:';
}

export interface EnvCheck {
  ok: boolean;
  warning: string | null;
}

/**
 * 현재 실행 환경을 점검한다. file:// 면 경고 메시지를 담아 반환.
 * @param loc 점검 대상 Location (기본: 현재 브라우저 location). 테스트는 mock 주입.
 */
export function checkEnvironment(loc: Location = window.location): EnvCheck {
  if (isFileProtocol(loc.protocol)) {
    return {
      ok: false,
      warning:
        'file:// 로 직접 열면 카메라(getUserMedia)와 WASM이 동작하지 않습니다. http://localhost 또는 https 환경에서 실행하세요.',
    };
  }
  if (!isSupportedProtocol(loc.protocol)) {
    return {
      ok: false,
      warning: `지원하지 않는 프로토콜(${loc.protocol})입니다. https 또는 http://localhost 에서 실행하세요.`,
    };
  }
  return { ok: true, warning: null };
}
