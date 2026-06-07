<script lang="ts">
  // S4 보정 — 3·2·1 카운트다운 동안 정면 yaw 샘플 수집 → camera.calibrate (Stage 4)
  import { modeColor, type Mode } from '../lib/design/utils';
  import ChamStage from '../components/ui/ChamStage.svelte';
  import TopBack from '../components/ui/TopBack.svelte';
  import ProgressRing from '../components/ui/ProgressRing.svelte';
  import CameraPanel from '../components/camera/CameraPanel.svelte';
  import { camera } from '../lib/stores/camera.svelte';

  let {
    mode,
    ondone,
    oncancel,
  }: { mode: Mode; ondone?: () => void; oncancel?: () => void } = $props();

  const col = $derived(modeColor(mode));
  let count = $state(3);
  let samples: number[] = [];

  // 카운트다운 동안 정면 yaw 샘플 수집(수비). 공격은 손 보정 의존 낮아 빈 보정.
  $effect(() => {
    if (mode !== 'defense') return;
    const id = setInterval(() => {
      const y = camera.sampleYaw();
      if (y != null) samples.push(y);
    }, 100);
    return () => clearInterval(id);
  });

  $effect(() => {
    if (count <= 0) {
      // 수집한 정면 샘플로 기준값 + 자동 임계값 확정 후 게임 진입 (PRD S4/S4.2)
      camera.calibrate(mode === 'defense' ? samples : []);
      const t = setTimeout(() => ondone?.(), 500);
      return () => clearTimeout(t);
    }
    // 검출 게이트(TASK-011) — 얼굴/손이 인식된 상태에서만 카운트 진행.
    // 미검출이면 타이머를 걸지 않아 카운트 멈춤(일시정지). camera.detected가
    // 의존이라 false→true 시 effect 재실행되며 멈춘 숫자에서 이어서 진행(리셋 X).
    if (!camera.detected) return;
    const t = setTimeout(() => count--, 850);
    return () => clearTimeout(t);
  });

  const progress = $derived((3 - count) / 3);
</script>

{#snippet guide()}
  <div class="guide">
    <div
      class="guideframe"
      class:square={mode === 'attack'}
      style:--c={col}
    ></div>
  </div>
{/snippet}

<ChamStage color={col}>
  <TopBack label="취소" onback={oncancel} />
  <div class="wrap">
    <div class="head">
      <div class="kicker">CALIBRATION</div>
      <div class="title">
        {mode === 'attack' ? '손을 펴서 화면 가운데에' : '정면을 바라봐 주세요'}
      </div>
      <div class="hint">
        {mode === 'attack'
          ? '손이 가이드 안에 들어오면 시작해요'
          : '얼굴이 가이드 안에 들어오면 시작해요'}
      </div>
    </div>
    <div class="campanel" style:--c={col}>
      <CameraPanel
        {mode}
        user="C"
        recog="ok"
        phase="ready"
        radius={16}
        showChrome={false}
        showLandmarks={false}
        {guide}
      />
      <div class="ringwrap">
        <ProgressRing {progress} size={140} color={col}>
          {#key count}
            <span class="count cham-count" style:--c={col}
              >{count > 0 ? count : '시작!'}</span
            >
          {/key}
        </ProgressRing>
      </div>
    </div>
    <span class="status" class:searching={!camera.detected} style:--c={col}>
      <span class="dot"></span>
      {#if camera.detected}
        {mode === 'attack' ? '손 인식됨' : '정면 인식됨'}
      {:else}
        {mode === 'attack' ? '손을 찾는 중…' : '얼굴을 찾는 중…'}
      {/if}
    </span>
  </div>
</ChamStage>

<style>
  .wrap {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 22px;
    padding: 24px;
  }
  .head {
    text-align: center;
  }
  .kicker {
    font-family: var(--f-mono);
    font-weight: 700;
    font-size: 12px;
    color: var(--c-muted);
    letter-spacing: 0.2em;
  }
  .title {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 24px;
    color: var(--c-text);
    margin-top: 6px;
  }
  .hint {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    color: var(--c-muted);
    margin-top: 6px;
  }
  .campanel {
    position: relative;
    width: min(360px, 86vw);
    aspect-ratio: 6 / 5;
    border-radius: var(--r-xl);
    overflow: hidden;
    border: 1.5px solid color-mix(in srgb, var(--c) 60%, transparent);
    box-shadow: 0 0 26px color-mix(in srgb, var(--c) 25%, transparent);
  }
  .ringwrap {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }
  .count {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 56px;
    color: var(--c);
    text-shadow: 0 0 22px color-mix(in srgb, var(--c) 70%, transparent);
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 12px;
    color: var(--c);
  }
  .status .dot {
    width: 7px;
    height: 7px;
    border-radius: 99px;
    background: var(--c);
    box-shadow: 0 0 8px var(--c);
  }
  .status.searching {
    color: var(--c-muted);
  }
  .status.searching .dot {
    background: var(--c-muted);
    box-shadow: none;
  }
  .guide {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }
  .guideframe {
    width: 44%;
    height: 64%;
    border-radius: 50%;
    border: 2px dashed color-mix(in srgb, var(--c) 70%, transparent);
  }
  .guideframe.square {
    width: 40%;
    height: 60%;
    border-radius: var(--r-lg);
  }
</style>
