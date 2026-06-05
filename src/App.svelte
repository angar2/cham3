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
  import Permission from './screens/Permission.svelte';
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

  // 권한 요청 — 실제 getUserMedia. 성공 시 모드 선택, 실패 시 거부 화면 (PRD S2).
  async function requestPermission() {
    await camera.start();
    if (camera.status === 'active') app.go('mode');
    else app.go('denied');
  }

  // 보정 진입 — 선택 모드의 인식 모델 lazy-load/스왑 (PRD 6).
  function toCalibrate() {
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

  // 음소거 설정 → 사운드 store 동기화 (세션 유지, PRD 8.6)
  $effect(() => {
    sound.setMute(app.settings.mute);
  });

  // 첫 사용자 제스처("시작하기") — AudioContext 활성화(자동재생 정책 회피, PRD 8.6)
  function startFromLanding() {
    sound.activate();
    app.go('permission');
  }
</script>

<div class="viewport">
  <div class="stage">
    {#if app.screen === 'landing'}
      <Landing
        onstart={startFromLanding}
        onhelp={() => app.openModal('help')}
      />
    {:else if app.screen === 'permission'}
      <Permission ongrant={requestPermission} ondeny={() => app.go('denied')} />
    {:else if app.screen === 'denied'}
      <Denied
        onretry={() => app.go('permission')}
        onhome={() => app.go('landing')}
      />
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
    inset: 0;
    background: var(--c-bg);
    overflow: hidden;
  }
  .stage {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
</style>
