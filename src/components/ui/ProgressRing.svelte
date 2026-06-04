<script lang="ts">
  // 원형 진행 링 — 보정 카운트다운 등에 사용 + 중앙 슬롯 (cham-shared ProgressRing)
  import type { Snippet } from 'svelte';

  let {
    progress = 0,
    size = 170,
    color = 'var(--c-cyan)',
    stroke = 6,
    children,
  }: {
    progress?: number;
    size?: number;
    color?: string;
    stroke?: number;
    children?: Snippet;
  } = $props();

  const r = $derived((size - stroke * 2) / 2);
  const circ = $derived(2 * Math.PI * r);
</script>

<div
  class="ring"
  style:width="{size}px"
  style:height="{size}px"
  style:--c={color}
>
  <svg width={size} height={size} style="transform: rotate(-90deg)">
    <circle
      class="track"
      cx={size / 2}
      cy={size / 2}
      {r}
      stroke-width={stroke}
      fill="none"
    />
    <circle
      class="bar"
      cx={size / 2}
      cy={size / 2}
      {r}
      stroke-width={stroke}
      fill="none"
      stroke-linecap="round"
      stroke-dasharray={circ}
      stroke-dashoffset={circ * (1 - progress)}
    />
  </svg>
  <div class="center">{@render children?.()}</div>
</div>

<style>
  .ring {
    position: relative;
  }
  .track {
    stroke: color-mix(in srgb, var(--c) 16%, transparent);
  }
  .bar {
    stroke: var(--c);
    transition: stroke-dashoffset 0.35s linear;
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 70%, transparent));
  }
  .center {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }
</style>
