<script lang="ts">
  // 컴퓨터 얼굴 플레이스홀더 — 원+점눈, 방향 따라 시선 이동 (cham-shared FacePlaceholder)
  import type { Dir } from '../../lib/design/dirs';
  import { dirRotate } from '../../lib/design/utils';

  let {
    dir = 'C',
    size = 150,
    active = false,
    color = 'var(--c-coral)',
  }: { dir?: Dir; size?: number; active?: boolean; color?: string } = $props();

  const rot = $derived(dirRotate(dir) * 0.5);
  const eye = $derived(dir === 'L' ? -6 : dir === 'R' ? 6 : 0);
</script>

<div
  class="face"
  class:active
  style:width="{size}px"
  style:height="{size}px"
  style:--c={color}
  style:transform="rotate({rot}deg)"
>
  <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
    <circle cx="60" cy="60" r="46" fill="#EAF6FF" />
    <circle cx={48 + eye} cy="54" r="6.5" fill="#0E1A2B" />
    <circle cx={74 + eye} cy="54" r="6.5" fill="#0E1A2B" />
    <rect
      x={50 + eye}
      y="76"
      width="20"
      height="6"
      rx="3"
      fill="#0E1A2B"
      opacity="0.7"
    />
  </svg>
</div>

<style>
  .face {
    position: relative;
    transition: transform 0.28s var(--ease);
  }
  .face.active {
    filter: drop-shadow(0 0 14px color-mix(in srgb, var(--c) 45%, transparent));
  }
</style>
