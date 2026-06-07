// 라운드 진행 store — 상태머신(PRD 11) 구동 + roundToken + 캡처/판정 + ROUND_GAP 하이브리드 (PRD 7)
// 순수 유틸(roundMachine/judge/difficulty/captureWindow)에 타이밍·토큰·camera/game 연동을 입힌다.

import {
  nextRoundState,
  type RoundState,
  type RoundEvent,
} from '../game/roundMachine';
import { judge, isWin, type Outcome } from '../game/judge';
import { chantInterval } from '../game/difficulty';
import { captureThreshold } from '../game/threshold';
import { summarizeCapture } from '../game/captureWindow';
import { DIRS, type Dir } from '../design/dirs';
import { camera } from './camera.svelte';
import { game } from './game.svelte';

const CAPTURE_MS = 600; // 입력 캡처 윈도 — 난이도 무관 고정 (PRD 6.3/7.4.1)
const CAPTURE_TICK_MS = 33; // 캡처 샘플 간격(~30fps)
const RESULT_MS = 1500; // 결과 배너 표시(~1.5s, PRD 7.6)
const VOID_RESTART_MS = 900; // 무효 후 재시작 안내 시간
const MAX_VOID_STREAK = 3; // 연속 무효 허용 한도 (PRD 7.4.1)
const NEUTRAL_HOLD_MS = 400; // 자세 복귀 안정 시간 (PRD 7.6)
const NEUTRAL_TICK_MS = 50;
const PREP_MS = 3000; // Play 진입 준비 텀 (BL-012)
const PREP_TICK_MS = 80; // 준비 게이트 polling 간격

class RoundStore {
  state = $state<RoundState>('IDLE');
  comp = $state<Dir>('C'); // 참봇 선택(라운드 시작 시 확정)
  beat = $state(0); // 0=대기 1·2="참!" 3="참!!"
  result = $state<Outcome | null>(null); // 직전 라운드 판정
  milestone = $state(false); // 콤보 마일스톤 연출 플래그
  voidStreak = $state(0); // 연속 무효 횟수
  preparing = $state(false); // Play 진입 준비 텀 진행 중 (정면 응시 게이팅 통과 — BL-012)

  // 비반응 런타임 핸들
  private token = 0; // roundToken — 모든 비동기 콜백 진입 시 일치 검사
  private timers: ReturnType<typeof setTimeout>[] = [];
  private captureIv: ReturnType<typeof setInterval> | null = null;
  private gapIv: ReturnType<typeof setInterval> | null = null;
  private prepIv: ReturnType<typeof setInterval> | null = null; // 준비 텀 게이트 (BL-012)
  private prevState: RoundState = 'IDLE';
  private paused = false; // 모달 오픈 등 사용자 일시정지 (BL-014)

  get ambiguous(): boolean {
    return this.result === 'ambiguous';
  }

  // 상태 전이 — 순수 머신 위임 + prevState 보존(PAUSED 복귀용)
  private go(event: RoundEvent): void {
    this.prevState = this.state;
    this.state = nextRoundState(this.state, event, {
      lives: game.lives,
      prevState: this.prevState,
    });
  }

  private timer(fn: () => void, ms: number, t: number): void {
    this.timers.push(
      setTimeout(() => {
        if (t !== this.token) return; // roundToken 잔상 차단
        fn();
      }, ms)
    );
  }

  private clearTimers(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (this.captureIv != null) {
      clearInterval(this.captureIv);
      this.captureIv = null;
    }
    if (this.gapIv != null) {
      clearInterval(this.gapIv);
      this.gapIv = null;
    }
    if (this.prepIv != null) {
      clearInterval(this.prepIv);
      this.prepIv = null;
    }
  }

  // 플레이 진입 — 보정(Calibrate 화면) 완료 후 호출. 깨끗이 리셋 후 첫 라운드 시작
  // (게임오버 후 재시작 포함 — 항상 IDLE에서 출발).
  enterPlay(): void {
    this.token += 1;
    this.clearTimers();
    this.paused = false;
    this.state = 'IDLE';
    this.voidStreak = 0;
    this.preparing = false;
    this.go('start'); // IDLE→CALIBRATING
    this.go('calibrated'); // →ROUND_READY
    console.info('[round] 플레이 진입 — 준비 텀 대기');
    this.startPrepare(this.token); // 정면 응시 게이팅 후 준비 텀 → 첫 라운드 (BL-012)
  }

  // 준비 텀 (BL-012) — Play 진입 직후 곧바로 시작하지 않고, 정면(중립) 응시가 확정되면
  // PREP_MS 동안 준비 표시 후 첫 라운드. 미응시면 보류(준비 시작 X). 준비 중 정면이 풀리면
  // 멈췄다가 복귀 시 다시 진행. ROUND_READY 상태를 유지하며 게이팅만 입힌다.
  private startPrepare(t: number): void {
    let readySince = 0;
    this.prepIv = setInterval(() => {
      if (t !== this.token) {
        if (this.prepIv != null) clearInterval(this.prepIv);
        return;
      }
      const neutral = camera.dir === 'C'; // 정면(수비) / 손 중립(공격)
      if (!neutral) {
        // 정면 미응시 — 준비 보류 (Play가 안내 표시)
        if (this.preparing) console.info('[round] 준비 중 정면 풀림 — 보류');
        readySince = 0;
        this.preparing = false;
        return;
      }
      if (readySince === 0) {
        readySince = performance.now();
        this.preparing = true; // 준비 표시 시작
        console.info('[round] 정면 응시 — 준비 텀 시작');
      } else if (performance.now() - readySince >= PREP_MS) {
        if (this.prepIv != null) {
          clearInterval(this.prepIv);
          this.prepIv = null;
        }
        this.preparing = false;
        console.info('[round] 준비 완료 — 첫 라운드');
        this.runRound();
      }
    }, PREP_TICK_MS);
  }

  // 참봇 방향 균등 확률 선택 (rng 주입 — 테스트 결정성).
  private pickComputer(rng: () => number = Math.random): Dir {
    return DIRS[Math.floor(rng() * DIRS.length)];
  }

  // 한 라운드 구동: ROUND_READY → CHANT(박자) → REVEAL → CAPTURE → JUDGE → RESULT → GAP.
  runRound(): void {
    const t = ++this.token; // 새 라운드 토큰
    this.clearTimers();
    this.comp = this.pickComputer();
    this.beat = 0;
    this.result = null;
    this.milestone = false;
    if (this.state !== 'ROUND_READY') this.go('voidRestart'); // 무효 재시작 등 → ROUND_READY 정합
    this.go('ready'); // ROUND_READY→CHANT
    const iv = chantInterval(game.combo);
    console.info(
      `[round] runRound token=${t} comp=${this.comp} interval=${iv}`
    );

    this.beat = 1; // "참!"
    this.timer(() => (this.beat = 2), iv, t); // "참!"
    this.timer(
      () => {
        this.beat = 3; // "참!!"
        this.go('chantDone'); // CHANT→REVEAL
        this.go('revealDone'); // REVEAL→CAPTURE
        this.startCapture(t);
      },
      iv * 2,
      t
    );
  }

  // CAPTURE — 600ms 고정 윈도, 프레임별 방향 샘플(난이도 effectiveT 적용).
  private startCapture(t: number): void {
    const frames: (Dir | null)[] = [];
    // 모드별 올바른 base(수비 yaw T / 공격 손 H) × 민감도 × streak boost — 라이브와 동일 base 공유.
    const T = captureThreshold(camera.thresholdInput, game.combo);
    this.captureIv = setInterval(() => {
      if (t !== this.token) return;
      frames.push(camera.sampleDir(T));
    }, CAPTURE_TICK_MS);
    this.timer(
      () => {
        if (this.captureIv != null) {
          clearInterval(this.captureIv);
          this.captureIv = null;
        }
        this.go('captureDone'); // CAPTURE→JUDGE
        this.resolve(frames, t);
      },
      CAPTURE_MS,
      t
    );
  }

  // JUDGE — 캡처 집계 → 무효/판정 분기.
  private resolve(frames: (Dir | null)[], t: number): void {
    const cap = summarizeCapture(frames);
    if (cap.outcome === 'void') {
      this.voidStreak += 1;
      console.info(`[round] 무효(인식 소실) voidStreak=${this.voidStreak}`);
      if (this.voidStreak > MAX_VOID_STREAK) {
        this.go('judgedVoid'); // JUDGE→ROUND_VOID
        this.go('voidExceeded'); // →PAUSED_NO_TARGET
        return;
      }
      this.go('judgedVoid'); // JUDGE→ROUND_VOID
      this.timer(() => this.runRound(), VOID_RESTART_MS, t); // 자동 재시작
      return;
    }
    this.voidStreak = 0;
    const player: Dir | null = cap.outcome === 'ambiguous' ? null : cap.dir;
    const mode = camera.mode ?? 'defense';
    const outcome = judge(player, this.comp, mode);
    this.result = outcome;
    const won = isWin(outcome);
    game.endRound(won); // 목숨/콤보/best/score + 마일스톤
    this.milestone = game.milestone;
    this.go(won ? 'judgedWin' : 'judgedLose'); // JUDGE→RESULT_*
    console.info(`[round] 판정 player=${player} → ${outcome} (won=${won})`);

    this.timer(
      () => {
        this.go('resultDone'); // RESULT→ROUND_GAP 또는 GAME_OVER
        if (this.state === 'ROUND_GAP') this.startGap(t);
        else console.info('[round] GAME_OVER');
      },
      RESULT_MS,
      t
    );
  }

  // ROUND_GAP — 중립 자세 0.4s 복귀 감지(자동) 또는 "다음 판" 버튼(수동) (PRD 7.6).
  private startGap(t: number): void {
    let neutralSince = 0;
    this.gapIv = setInterval(() => {
      if (t !== this.token) {
        if (this.gapIv != null) clearInterval(this.gapIv);
        return;
      }
      const neutral = camera.dir === 'C'; // 정면(수비) / 손 중립(공격)
      if (neutral) {
        if (neutralSince === 0) neutralSince = performance.now();
        else if (performance.now() - neutralSince >= NEUTRAL_HOLD_MS) {
          console.info('[round] 자세 복귀 감지 — 다음 라운드');
          this.advanceFromGap(t);
        }
      } else {
        neutralSince = 0;
      }
    }, NEUTRAL_TICK_MS);
  }

  // 다음 판 — 자세 복귀(자동) 진입. ROUND_GAP에서 중립 0.4s 유지 시 startGap이 호출.
  private advanceFromGap(t: number): void {
    if (t !== this.token) return;
    if (this.gapIv != null) {
      clearInterval(this.gapIv);
      this.gapIv = null;
    }
    this.go('gapResume'); // ROUND_GAP→ROUND_READY
    this.runRound();
  }

  // 재보정 버튼 — 진행 중 라운드 무효화 + 보정으로.
  recalibrate(): void {
    this.token += 1; // 이전 체인 전부 무효
    this.clearTimers();
    this.go('recalibrate'); // →CALIBRATING
    console.info('[round] 재보정 요청');
  }

  // 일시정지 — 모달 오픈 중 게임 루프 정지 (BL-014). token 증가로 진행 중 콜백 전부 무효화.
  // 진행 중이 아닌 상태(IDLE/GAME_OVER)는 멈출 게 없으므로 no-op.
  pause(): void {
    if (this.paused) return;
    if (this.state === 'IDLE' || this.state === 'GAME_OVER') return;
    this.paused = true;
    this.token += 1;
    this.clearTimers();
    console.info(`[round] 일시정지 (state=${this.state})`);
  }

  // 재개 — 모달 닫힘 시 호출. 캡처 윈도(600ms 고정)는 중간 복원 불가 → 현재 라운드를
  // ROUND_READY로 리셋 후 처음부터 재시작. 누적 상태(game store)는 보존.
  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.token += 1;
    this.clearTimers();
    this.state = 'ROUND_READY';
    console.info('[round] 재개 — 라운드 재시작');
    this.runRound();
  }

  // 나가기/홈 — 전체 정지 + IDLE.
  exit(): void {
    this.token += 1;
    this.clearTimers();
    this.paused = false;
    this.go('exit'); // →IDLE
    this.beat = 0;
    this.result = null;
    this.preparing = false;
    console.info('[round] 나가기');
  }
}

export const round = new RoundStore();
