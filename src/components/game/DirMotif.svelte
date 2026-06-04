<script lang="ts">
  // 작은 ◀ ● ▶ 방향 모티프 (cham-screens DirMotif) — 가운데 점은 청록 고정
  let {
    color = 'var(--c-muted)',
    size = 16,
    gap = 10,
  }: { color?: string; size?: number; gap?: number } = $props();
</script>

<div
  class="motif"
  style:--c={color}
  style:font-size="{size}px"
  style:gap="{gap}px"
>
  <span>◀</span><span class="mid">●</span><span>▶</span>
</div>

<style>
  .motif {
    display: flex;
    color: var(--c);
    opacity: 0.9;
  }
  .mid {
    color: var(--c-cyan);
  }
</style>
