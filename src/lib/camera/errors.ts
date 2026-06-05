// getUserMedia 에러 분류 + 사용자 친화 카피 매핑 (PRD 12 엣지 케이스)

/** 카메라 획득 실패 종류 — 각 케이스별 안내 분기 */
export type CameraErrorKind =
  | 'denied' // 권한 거부
  | 'no_device' // 카메라 장치 없음
  | 'busy' // 다른 앱이 점유
  | 'unsupported' // getUserMedia 미지원 환경(file:// 등)
  | 'unknown'; // 기타

/**
 * DOMException.name → CameraErrorKind 분류 (PRD 12).
 * - NotAllowedError / SecurityError → 권한 거부
 * - NotFoundError / DevicesNotFoundError → 장치 없음
 * - NotReadableError / AbortError / TrackStartError → 점유
 * - TypeError / NotSupportedError → 미지원
 */
export function classifyCameraError(name: string): CameraErrorKind {
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'no_device';
    case 'NotReadableError':
    case 'AbortError':
    case 'TrackStartError':
      return 'busy';
    case 'TypeError':
    case 'NotSupportedError':
      return 'unsupported';
    default:
      return 'unknown';
  }
}

/** 케이스별 사용자 안내 카피 (PRD 12 톤) */
export function cameraErrorMessage(kind: CameraErrorKind): string {
  switch (kind) {
    case 'denied':
      return '카메라 사용이 거부됐어요. 브라우저 주소창의 카메라 아이콘에서 권한을 허용한 뒤 다시 시도해 주세요.';
    case 'no_device':
      return '사용 가능한 카메라가 없어요. 카메라가 연결돼 있는지 확인해 주세요.';
    case 'busy':
      return '다른 앱(줌·페이스타임 등)이 카메라를 쓰고 있어요. 해당 앱을 종료한 뒤 다시 시도해 주세요.';
    case 'unsupported':
      return 'localhost 또는 https 환경에서 열어주세요. file:// 로 직접 열면 카메라를 쓸 수 없어요.';
    case 'unknown':
      return '카메라를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.';
  }
}
