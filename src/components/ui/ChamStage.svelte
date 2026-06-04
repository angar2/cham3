<script lang="ts">
  // 공통 무대 배경 셸 — 딥네이비 + 글로우 + 바닥 그리드 + 콘텐츠 슬롯 (cham-shared ChamStage)
  import type { Snippet } from 'svelte';
  import GlowBg from './GlowBg.svelte';
  import FloorGrid from './FloorGrid.svelte';

  let {
    color = 'var(--c-cyan)',
    children,
  }: { color?: string; children?: Snippet } = $props();
</script>

<div class="root">
  <GlowBg {color} />
  <FloorGrid {color} />
  {@render children?.()}
</div>

<style>
  .root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--c-bg);
    color: var(--c-text);
    font-family: var(--f-body);
  }
</style>
