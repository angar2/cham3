<script lang="ts">
  // S3 모드 선택 — 수비/공격 카드 2종 + 시작 (cham-screens ModeSelectScreen)
  import type { Mode } from '../lib/design/utils';
  import { modeColor } from '../lib/design/utils';
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Button from '../components/ui/Button.svelte';
  import TopBack from '../components/ui/TopBack.svelte';
  import ModeCard from './ModeCard.svelte';
  import { camera } from '../lib/stores/camera.svelte';

  let {
    mode = null,
    onselect,
    onstart,
    onback,
  }: {
    mode?: Mode | null;
    onselect?: (m: Mode) => void;
    onstart?: () => void;
    onback?: () => void;
  } = $props();

  const col = $derived(mode ? modeColor(mode) : 'var(--c-cyan)');
</script>

<ChamStage color={col}>
  <TopBack {onback} />
  <div class="wrap">
    <div class="head">
      <div class="kicker">SELECT MODE</div>
      <div class="title">모드 선택</div>
    </div>
    <div class="cards">
      <ModeCard kind="defense" selected={mode} {onselect} />
      <ModeCard kind="attack" selected={mode} {onselect} />
    </div>
    <!-- 권한 요청 중(requesting)엔 버튼 비활성+로딩 — 중복 클릭/중복 팝업 방지 -->
    <Button
      size="lg"
      color={col}
      disabled={!mode || camera.status === 'requesting'}
      onclick={onstart}
    >
      {#if camera.status === 'requesting'}
        <span class="spinner"></span> 준비 중…
      {:else}
        이 모드로 시작 ▶
      {/if}
    </Button>
    <!-- 권한 직전 한 줄 안내 (PRD S2) — "이 모드로 시작" 클릭이 브라우저 권한 팝업 트리거 -->
    <span class="permhint">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect
          x="3"
          y="6"
          width="14"
          height="12"
          rx="2.5"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M17 10l4-2.5v9L17 14"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
      </svg>
      카메라로 동작을 인식해요 · 저장 안 함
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
    gap: 26px;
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
    font-size: 28px;
    color: var(--c-text);
    margin-top: 6px;
  }
  .cards {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    justify-content: center;
  }
  /* 모바일 — 카드 세로적층 시 간격 압축으로 세로 넘침 방지(G, TASK-019) */
  @media (max-width: 767px) {
    .wrap {
      gap: 16px;
    }
    .cards {
      gap: 12px;
    }
  }
  .permhint {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 12px;
    color: var(--c-muted);
  }
  .spinner {
    width: 15px;
    height: 15px;
    border-radius: var(--r-pill);
    border: 2px solid color-mix(in srgb, var(--c-bg) 35%, transparent);
    border-top-color: var(--c-bg);
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
