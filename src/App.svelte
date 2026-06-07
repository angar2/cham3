<!-- 앱 루트 — screen store 라우팅 + 반응형 flow 루트 + 모달 오버레이 (cham-app ChamApp) -->
<!-- Stage 8: 1120×680 고정 scale 캔버스 폐기 → 100dvw×100dvh 반응형 루트. 각 화면이 자체 반응형 레이아웃 책임. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { app } from './lib/stores/app.svelte';
  import { game } from './lib/stores/game.svelte';
  import { camera } from './lib/stores/camera.svelte';
  import { round } from './lib/stores/round.svelte';
  import { sound } from './lib/audio/sound.svelte';
  import Landing from './screens/Landing.svelte';
  import Denied from './screens/Denied.svelte';
  import ModeSelect from './screens/ModeSelect.svelte';
  import Calibrate from './screens/Calibrate.svelte';
  import Play from './screens/Play.svelte';
  import GameOver from './screens/GameOver.svelte';
  import Help from './modals/Help.svelte';
  import Settings from './modals/Settings.svelte';
  import Pause from './modals/Pause.svelte';

  // 앱 진입 시 인식 런타임 프리로드 1회 (PRD 5/S1). 재시도는 랜딩 버튼이 명시 호출.
  onMount(() => {
    camera.preload();
  });

  // 홈(S1) 복귀 시 카메라 정지(절전) + 라운드 정지. 게임오버(S6)는 유지 (PRD 10.6).
  $effect(() => {
    if (app.screen === 'landing') {
      camera.stop();
      round.exit();
    }
  });

  // 모드 확정 → 인라인 권한 요청(PRD S2: 별도 화면 없이 보정 진입 시점 getUserMedia).
  // 허용 시 모델 스왑 + 보정 진입, 거부/실패 시 거부 화면.
  async function toCalibrate() {
    console.info('[app] 인라인 카메라 권한 요청 시작');
    await camera.start();
    if (camera.status !== 'active') {
      console.warn('[app] 권한 미획득 → 거부 화면', camera.errorKind);
      app.go('denied');
      return;
    }
    if (app.mode) camera.setMode(app.mode);
    app.go('calibrate');
  }

  // 보정 완료 → 새 런 + 라운드 상태머신 구동 시작 (PRD 11)
  function startRun() {
    game.startRun();
    app.go('play');
    round.enterPlay();
  }

  // 목숨 소진 → 결과 화면 (결과 연출 후 전환)
  $effect(() => {
    if (game.gameOver && app.screen === 'play') {
      const t = setTimeout(() => app.go('over'), 1100);
      return () => clearTimeout(t);
    }
  });

  // 모달 오픈 중 게임 루프 정지 (BL-014). pause/help/settings 어느 모달이 떠도 정지,
  // 모달 전부 닫히면 현재 라운드를 처음부터 재시작해 재개. (Play 화면에서만 적용.)
  $effect(() => {
    if (app.screen !== 'play') return;
    if (app.modal != null) round.pause();
    else round.resume();
  });

  // 음소거 설정 → 사운드 store 동기화 (세션 유지, PRD 8.6)
  $effect(() => {
    sound.setMute(app.settings.mute);
  });

  // 첫 사용자 제스처("시작하기") — AudioContext 활성화(자동재생 정책 회피, PRD 8.6).
  // 권한은 별도 화면 없이 모드 선택 후 보정 진입 시점에 인라인 요청 (PRD S2).
  function startFromLanding() {
    sound.activate();
    app.go('mode');
  }
</script>

<div class="viewport">
  <div class="stage">
    {#if app.screen === 'landing'}
      <Landing
        onstart={startFromLanding}
        onhelp={() => app.openModal('help')}
      />
    {:else if app.screen === 'denied'}
      <Denied onretry={() => app.go('mode')} onhome={() => app.go('landing')} />
    {:else if app.screen === 'mode'}
      <ModeSelect
        mode={app.mode}
        onselect={(m) => app.setMode(m)}
        onstart={toCalibrate}
        onback={() => app.go('landing')}
      />
    {:else if app.screen === 'calibrate' && app.mode}
      <Calibrate
        mode={app.mode}
        ondone={startRun}
        oncancel={() => app.go('mode')}
      />
    {:else if app.screen === 'play' && app.mode}
      <Play
        mode={app.mode}
        onpause={() => app.openModal('pause')}
        onhelp={() => app.openModal('help')}
      />
    {:else if app.screen === 'over'}
      <GameOver
        mode={app.mode ?? 'defense'}
        bestCombo={game.bestCombo}
        totalSuccess={game.totalSuccess}
        best={game.best}
        isNewRecord={game.isNewRecord}
        onretry={startRun}
        onchangemode={() => app.go('mode')}
        onhome={() => app.go('landing')}
      />
    {/if}

    {#if app.modal === 'help'}
      <Help onclose={() => app.closeModal()} />
    {:else if app.modal === 'settings'}
      <Settings
        settings={app.settings}
        onchange={(p) => app.updateSettings(p)}
        onclose={() => app.openModal('pause')}
      />
    {:else if app.modal === 'pause'}
      <Pause
        onresume={() => app.closeModal()}
        onsettings={() => app.openModal('settings')}
        onhelp={() => app.openModal('help')}
        onhome={() => {
          app.closeModal();
          app.go('landing');
        }}
      />
    {/if}
  </div>
</div>

<style>
  /* 반응형 루트 — 뷰포트를 꽉 채움(레터박스 없음). 각 화면이 ChamStage로 자체 배경/레이아웃. */
  .viewport {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    /* 동적 뷰포트 — 모바일 주소창 변화 반영, 하단 콘텐츠 가림 방지 (TASK-019 E).
       100dvh 미지원 구형 브라우저는 100vh로 폴백. */
    height: 100vh;
    height: 100dvh;
    background: var(--c-bg);
    overflow: hidden;
    /* 노치/홈바 안전영역 — 전역 단일 적용점 (TASK-019 E) */
    padding: env(safe-area-inset-top) env(safe-area-inset-right)
      env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  .stage {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
</style>
