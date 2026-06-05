<script lang="ts">
  // 방향 입력 행 — ◀ ● ▶ 클릭(또는 방향키) + 컴퓨터 수 CPU 뱃지 (cham-play InputRow)
  import type { Dir } from '../lib/design/dirs';

  let {
    pick = null,
    onchoose,
    locked = false,
    color,
    comp = 'C',
    showComp = false,
  }: {
    pick?: Dir | null;
    onchoose?: (d: Dir) => void;
    locked?: boolean;
    color: string;
    comp?: Dir;
    showComp?: boolean;
  } = $props();

  const items: [Dir, string, string][] = [
    ['L', '왼쪽', '◀'],
    ['C', '정면', '●'],
    ['R', '오른쪽', '▶'],
  ];
</script>

<div class="row">
  {#each items as [k, label, glyph] (k)}
    <button
      class="cell"
      class:on={pick === k}
      class:cpu={showComp && comp === k}
      style:--c={color}
      disabled={locked}
      onclick={() => onchoose?.(k)}
    >
      <span class="glyph">{glyph}</span>
      <span class="lab">{label}</span>
      {#if showComp && comp === k}
        <span class="cpubadge">CPU</span>
      {/if}
    </button>
  {/each}
</div>

<style>
  .row {
    display: flex;
    gap: clamp(8px, 2vw, 14px);
  }
  .cell {
    width: clamp(64px, 20vw, 92px);
    padding: 12px 0;
    border-radius: var(--r-md);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    transition: all 0.15s;
    border: 1.5px solid var(--c-border);
    background: color-mix(in srgb, var(--c-panel) 50%, transparent);
    color: var(--c-muted);
    position: relative;
  }
  .cell:disabled {
    cursor: default;
  }
  .cell.cpu {
    border-color: color-mix(in srgb, var(--c-text) 50%, transparent);
  }
  .cell.on {
    border-color: var(--c);
    background: color-mix(in srgb, var(--c) 18%, transparent);
    color: var(--c);
    box-shadow: 0 0 18px color-mix(in srgb, var(--c) 40%, transparent);
    transform: translateY(-2px);
  }
  .glyph {
    font-size: 22px;
    line-height: 1;
    color: var(--c-muted);
  }
  .cell.on .glyph {
    color: var(--c);
  }
  .cell.cpu .glyph {
    color: var(--c-text);
  }
  .lab {
    font-family: var(--f-body);
    font-weight: 700;
    font-size: 11px;
  }
  .cpubadge {
    position: absolute;
    top: -9px;
    right: -6px;
    font-family: var(--f-mono);
    font-weight: 800;
    font-size: 9px;
    color: var(--c-text);
    background: var(--c-panel-2);
    border: 1px solid var(--c-border);
    border-radius: 6px;
    padding: 1px 5px;
  }
</style>
