// 라운드 상태머신 순수 전이 — PRD 11 그래프를 부수효과 없는 함수로 (store가 위임 구동)

export type RoundState =
  | 'IDLE'
  | 'CALIBRATING'
  | 'ROUND_READY'
  | 'CHANT'
  | 'REVEAL'
  | 'CAPTURE'
  | 'JUDGE'
  | 'RESULT_WIN'
  | 'RESULT_LOSE'
  | 'ROUND_VOID'
  | 'ROUND_GAP'
  | 'GAME_OVER'
  | 'PAUSED_NO_TARGET';

export type RoundEvent =
  | 'start' // 게임 진입 → 보정
  | 'calibrated' // 보정 완료
  | 'ready' // 준비 → 참참참 시작
  | 'chantDone' // "참! 참!" 종료
  | 'revealDone' // "참!!" 공개 종료
  | 'captureDone' // 600ms 캡처 윈도 종료
  | 'judgedWin'
  | 'judgedLose'
  | 'judgedVoid' // 인식 소실 무효
  | 'resultDone' // 결과 배너 종료
  | 'gapResume' // 자세 복귀/다음 판 버튼
  | 'voidRestart' // 무효 자동 재시작(3회 이내)
  | 'voidExceeded' // 무효 3회 초과
  | 'targetLost' // 얼굴/손 소실
  | 'targetBack' // 타깃 복귀
  | 'recalibrate' // 보정 버튼
  | 'exit'; // 나가기

export interface RoundCtx {
  /** 남은 목숨 — RESULT_LOSE 후 GAME_OVER 분기에 사용. */
  lives: number;
  /** PAUSED 진입 직전 상태 — targetBack 복귀용. */
  prevState?: RoundState;
}

/**
 * 상태 + 이벤트 → 다음 상태 (PRD 11). 미정의 전이는 동일 상태 유지(no-op).
 * 글로벌 이벤트(exit/recalibrate/targetLost/targetBack)는 상태 무관 우선 처리.
 */
export function nextRoundState(
  state: RoundState,
  event: RoundEvent,
  ctx: RoundCtx = { lives: 3 }
): RoundState {
  const next = computeNext(state, event, ctx);
  if (next !== state) {
    console.debug(`[roundMachine] ${state} --${event}--> ${next}`);
  }
  return next;
}

function computeNext(
  state: RoundState,
  event: RoundEvent,
  ctx: RoundCtx
): RoundState {
  // 글로벌 전이 (상태 무관)
  if (event === 'exit') return 'IDLE';
  if (event === 'recalibrate') return 'CALIBRATING';
  if (event === 'targetLost') {
    // CAPTURE 중 소실은 윈도 종료 시 무효로 처리 — 여기선 no-op
    return state === 'CAPTURE' || state === 'PAUSED_NO_TARGET'
      ? state
      : 'PAUSED_NO_TARGET';
  }
  if (event === 'targetBack') {
    return state === 'PAUSED_NO_TARGET'
      ? (ctx.prevState ?? 'ROUND_READY')
      : state;
  }

  switch (state) {
    case 'IDLE':
      return event === 'start' ? 'CALIBRATING' : state;
    case 'CALIBRATING':
      return event === 'calibrated' ? 'ROUND_READY' : state;
    case 'ROUND_READY':
      return event === 'ready' ? 'CHANT' : state;
    case 'CHANT':
      return event === 'chantDone' ? 'REVEAL' : state;
    case 'REVEAL':
      return event === 'revealDone' ? 'CAPTURE' : state;
    case 'CAPTURE':
      return event === 'captureDone' ? 'JUDGE' : state;
    case 'JUDGE':
      if (event === 'judgedWin') return 'RESULT_WIN';
      if (event === 'judgedLose') return 'RESULT_LOSE';
      if (event === 'judgedVoid') return 'ROUND_VOID';
      return state;
    case 'RESULT_WIN':
      return event === 'resultDone' ? 'ROUND_GAP' : state;
    case 'RESULT_LOSE':
      if (event === 'resultDone')
        return ctx.lives > 0 ? 'ROUND_GAP' : 'GAME_OVER';
      return state;
    case 'ROUND_VOID':
      if (event === 'voidRestart') return 'ROUND_READY';
      if (event === 'voidExceeded') return 'PAUSED_NO_TARGET';
      return state;
    case 'ROUND_GAP':
      return event === 'gapResume' ? 'ROUND_READY' : state;
    case 'GAME_OVER':
      return state; // 종료 — 재시작은 store가 새 런으로
    case 'PAUSED_NO_TARGET':
      return state; // 복귀는 targetBack(글로벌)에서 처리
    default:
      return state;
  }
}
