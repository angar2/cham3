// 게임 진행 runes store — state.ts 순수 로직 위임 + best localStorage 영속 (cham-app 게임상태 이식)
import {
  initialRun,
  applyRoundResult,
  isMilestone,
  type GameState,
} from '../game/state';
import { loadBest, saveBest } from './storage';

class GameStore {
  state = $state<GameState>(initialRun(loadBest(localStorage)));
  milestone = $state(false); // 직전 라운드 콤보 마일스톤 여부

  get lives() {
    return this.state.lives;
  }
  get combo() {
    return this.state.combo;
  }
  get best() {
    return this.state.best;
  }
  get totalSuccess() {
    return this.state.totalSuccess;
  }
  get bestCombo() {
    return this.state.bestCombo;
  }
  get isNewRecord() {
    return this.state.isNewRecord;
  }
  get gameOver() {
    return this.state.gameOver;
  }

  // 새 런 시작 — 직전 best 이어받기
  startRun() {
    this.state = initialRun(this.state.best);
    this.milestone = false;
  }

  // 한 라운드 종료 — 결과 적용 + best 영속 + 마일스톤 계산
  endRound(won: boolean) {
    this.state = applyRoundResult(this.state, won);
    this.milestone = won && isMilestone(this.state.combo);
    saveBest(localStorage, this.state.best);
  }
}

export const game = new GameStore();
