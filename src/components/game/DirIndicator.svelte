<script lang="ts">
  // ◀ ● ▶ 실시간 방향 인디케이터 — 활성 칸 강조 (cham-shared DirIndicator)
  import type { Dir } from '../../lib/design/dirs';

  let {
    dir = null,
    color = 'var(--c-cyan)',
    live = false,
    scale = 1,
  }: {
    dir?: Dir | null;
    color?: string;
    live?: boolean;
    scale?: number;
  } = $props();

  const items: [Dir, string][] = [
    ['L', '◀'],
    ['C', '●'],
    ['R', '▶'],
  ];
</script>

<div class="ind" style:--c={color} style:--s={scale}>
  {#each items as [k, glyph] (k)}
    <div class="cell" class:on={dir === k} class:live>{glyph}</div>
  {/each}
</div>

<style>
  .ind {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: calc(8px * var(--s));
    padding: 4px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c-bg) 50%, transparent);
  }
  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    width: calc(30px * var(--s));
    height: calc(30px * var(--s));
    border-radius: 8px;
    font-size: calc(15px * var(--s));
    font-weight: 700;
    color: var(--c-muted);
    background: color-mix(in srgb, var(--c-panel-2) 55%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 25%, transparent);
    transition: all 0.18s var(--ease);
  }
  .cell.live {
    color: var(--c);
  }
  .cell.on {
    color: var(--c-bg);
    background: var(--c);
    border-color: var(--c);
    box-shadow: 0 0 14px color-mix(in srgb, var(--c) 70%, transparent);
  }
</style>
