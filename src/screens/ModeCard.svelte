<script lang="ts">
  // S3 모드 카드 — 수비/공격 선택 카드 (cham-screens ModeCard)
  import type { Mode } from '../lib/design/utils';
  import ShieldIcon from '../components/game/icons/ShieldIcon.svelte';
  import SwordIcon from '../components/game/icons/SwordIcon.svelte';

  let {
    kind,
    selected = null,
    onselect,
  }: {
    kind: Mode;
    selected?: Mode | null;
    onselect?: (m: Mode) => void;
  } = $props();

  const isAtk = $derived(kind === 'attack');
  const col = $derived(isAtk ? 'var(--c-coral)' : 'var(--c-cyan)');
  const on = $derived(selected === kind);
</script>

<button class="card" class:on style:--c={col} onclick={() => onselect?.(kind)}>
  <div class="top">
    <div class="iconbox">
      {#if isAtk}
        <SwordIcon color={col} size={26} />
      {:else}
        <ShieldIcon color={col} size={26} />
      {/if}
    </div>
    <span class="radio">
      {#if on}<span class="dot"></span>{/if}
    </span>
  </div>
  <div class="title">{isAtk ? '공격 모드' : '수비 모드'}</div>
  <div class="subtitle">{isAtk ? '손 인식' : '고개 인식'}</div>
  <div class="desc">
    {isAtk
      ? '마지막 “참!”에 참봇과 같은 방향을 가리켜 맞히세요.'
      : '마지막 “참!”에 참봇과 다른 방향으로 피하세요.'}
  </div>
</button>

<style>
  .card {
    width: min(280px, 86vw);
    text-align: left;
    cursor: pointer;
    border-radius: var(--r-2xl);
    padding: 26px;
    background: color-mix(in srgb, var(--c-panel) 55%, transparent);
    border: 1.5px solid var(--c-border);
    transition: all 0.2s;
  }
  /* 모바일 — 카드 패딩 압축으로 세로 적층 높이 절약(G, TASK-019) */
  @media (max-width: 767px) {
    .card {
      padding: 16px 18px;
    }
  }
  .card.on {
    background: color-mix(in srgb, var(--c) 12%, transparent);
    border-color: var(--c);
    box-shadow: 0 0 28px color-mix(in srgb, var(--c) 35%, transparent);
    transform: translateY(-3px);
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .iconbox {
    width: 52px;
    height: 52px;
    border-radius: var(--r-md);
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--c) 16%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 50%, transparent);
  }
  .radio {
    width: 22px;
    height: 22px;
    border-radius: 99px;
    border: 2px solid var(--c-border);
    display: grid;
    place-items: center;
  }
  .card.on .radio {
    border-color: var(--c);
  }
  .dot {
    width: 11px;
    height: 11px;
    border-radius: 99px;
    background: var(--c);
    box-shadow: 0 0 8px var(--c);
  }
  .title {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 22px;
    color: var(--c);
    margin-top: 18px;
    letter-spacing: 0.02em;
  }
  .subtitle {
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 13px;
    color: var(--c-text);
    margin-top: 6px;
  }
  .desc {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 12px;
    line-height: 1.5;
    color: var(--c-muted);
    margin-top: 8px;
  }
</style>
