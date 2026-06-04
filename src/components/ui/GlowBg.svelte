<script lang="ts">
  // 화면 상단 방사형 글로우 배경 조각 (cham-shared GlowBg)
  let {
    color = 'var(--c-cyan)',
    intensity = 0.1,
  }: { color?: string; intensity?: number } = $props();
</script>

<div class="glow" style:--c={color} style:--ap="{intensity * 100}%"></div>

<style>
  .glow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      70% 55% at 50% 36%,
      color-mix(in srgb, var(--c) var(--ap), transparent),
      transparent 70%
    );
  }
</style>
