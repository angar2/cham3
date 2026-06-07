<script lang="ts">
  // HUD 아이콘 버튼 — 도움말/일시정지 등 (cham-play HudIconBtn)
  import type { Snippet } from 'svelte';

  let {
    label,
    onclick,
    children,
  }: { label: string; onclick?: () => void; children?: Snippet } = $props();
</script>

<button class="hudbtn" title={label} aria-label={label} {onclick}>
  {@render children?.()}
</button>

<style>
  .hudbtn {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--c-panel-2) 70%, transparent);
    border: 1px solid var(--c-border);
    color: var(--c-muted);
    cursor: pointer;
  }

  /* 모바일 — HUD 1행 폭 확보 위해 버튼 축소 (TASK-019 A) */
  @media (max-width: 767px) {
    .hudbtn {
      width: 32px;
      height: 32px;
    }
  }
</style>
