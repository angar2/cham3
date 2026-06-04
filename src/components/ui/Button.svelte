<script lang="ts">
  // 공통 버튼 — primary/ghost/quiet × lg/md/sm, 모드 색 글로우 (cham-shared Btn)
  import type { Snippet } from 'svelte';

  let {
    color = 'var(--c-cyan)',
    variant = 'primary',
    size = 'md',
    disabled = false,
    onclick,
    children,
  }: {
    color?: string;
    variant?: 'primary' | 'ghost' | 'quiet';
    size?: 'lg' | 'md' | 'sm';
    disabled?: boolean;
    onclick?: () => void;
    children?: Snippet;
  } = $props();
</script>

<button
  class="btn {variant} {size}"
  style:--c={color}
  {disabled}
  onclick={disabled ? undefined : onclick}
>
  {@render children?.()}
</button>

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    border-radius: var(--r-pill);
    font-family: var(--f-body);
    font-weight: 800;
    transition: all 0.16s;
    white-space: nowrap;
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .lg {
    padding: 15px 36px;
    font-size: 17px;
  }
  .md {
    padding: 12px 26px;
    font-size: 15px;
  }
  .sm {
    padding: 8px 16px;
    font-size: 13px;
  }
  .primary {
    border: none;
    background: var(--c);
    color: var(--c-bg);
    box-shadow: 0 0 22px color-mix(in srgb, var(--c) 45%, transparent);
  }
  .ghost {
    border: 1.5px solid color-mix(in srgb, var(--c) 55%, transparent);
    background: transparent;
    color: var(--c);
  }
  .quiet {
    border: 1px solid var(--c-border);
    background: color-mix(in srgb, var(--c-panel) 60%, transparent);
    color: var(--c-text);
  }
</style>
