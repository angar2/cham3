<script lang="ts">
  // 수비/공격 모드 토글 (cham-shared ModeToggle)
  import type { Mode } from '../../lib/design/utils';
  import ShieldIcon from './icons/ShieldIcon.svelte';
  import SwordIcon from './icons/SwordIcon.svelte';

  let {
    mode = null,
    size = 'md',
    onchange,
  }: {
    mode?: Mode | null;
    size?: 'sm' | 'md';
    onchange?: (m: Mode) => void;
  } = $props();
</script>

<div class="wrap" class:sm={size === 'sm'}>
  <button
    class="opt def"
    class:on={mode === 'defense'}
    onclick={() => onchange?.('defense')}
  >
    <ShieldIcon
      color={mode === 'defense' ? 'var(--c-cyan)' : 'var(--c-muted)'}
    />수비
  </button>
  <button
    class="opt atk"
    class:on={mode === 'attack'}
    onclick={() => onchange?.('attack')}
  >
    <SwordIcon
      color={mode === 'attack' ? 'var(--c-coral)' : 'var(--c-muted)'}
    />공격
  </button>
</div>

<style>
  .wrap {
    display: flex;
    gap: 6px;
    padding: 4px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 60%, transparent);
    border: 1px solid var(--c-border);
  }
  .opt {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: var(--r-pill);
    cursor: pointer;
    border: 1px solid var(--c-border);
    background: transparent;
    color: var(--c-muted);
    font-family: var(--f-body);
    font-weight: 700;
    font-size: 12px;
    transition: all 0.18s;
    white-space: nowrap;
  }
  .wrap.sm .opt {
    padding: 5px 11px;
  }
  .def.on {
    border-color: var(--c-cyan);
    background: color-mix(in srgb, var(--c-cyan) 16%, transparent);
    color: var(--c-cyan);
    box-shadow: 0 0 12px color-mix(in srgb, var(--c-cyan) 35%, transparent);
  }
  .atk.on {
    border-color: var(--c-coral);
    background: color-mix(in srgb, var(--c-coral) 16%, transparent);
    color: var(--c-coral);
    box-shadow: 0 0 12px color-mix(in srgb, var(--c-coral) 35%, transparent);
  }
</style>
