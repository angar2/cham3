<script lang="ts">
  // 모달 셸 — 오버레이 + 패널 + 헤더(타이틀/닫기) + 본문/푸터 슬롯 (cham-shared Modal)
  import type { Snippet } from 'svelte';

  let {
    title,
    color = 'var(--c-cyan)',
    width = 440,
    onclose,
    children,
    footer,
  }: {
    title: string;
    color?: string;
    width?: number;
    onclose?: () => void;
    children?: Snippet;
    footer?: Snippet;
  } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="overlay" onclick={onclose}>
  <div
    class="panel cham-modalin"
    style:--c={color}
    style:width="{width}px"
    role="dialog"
    aria-label={title}
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
  >
    <div class="head">
      <h3>{title}</h3>
      <button class="close" onclick={onclose} aria-label="닫기">✕</button>
    </div>
    {@render children?.()}
    {#if footer}
      <div class="foot">{@render footer()}</div>
    {/if}
  </div>
</div>

<style>
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, #06101c 74%, transparent);
    padding: 20px;
  }
  .panel {
    width: 440px;
    max-width: 92%;
    max-height: 88%;
    overflow-y: auto;
    background: var(--c-panel);
    border: 1px solid color-mix(in srgb, var(--c) 40%, transparent);
    border-radius: var(--r-xl);
    padding: 24px;
    box-shadow:
      0 24px 70px rgba(0, 0, 0, 0.55),
      0 0 34px color-mix(in srgb, var(--c) 14%, transparent);
    font-family: var(--f-body);
    color: var(--c-text);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .head h3 {
    margin: 0;
    font-weight: 800;
    font-size: 19px;
    color: var(--c);
  }
  .close {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    border: 1px solid var(--c-border);
    background: transparent;
    color: var(--c-muted);
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
  }
  .foot {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 22px;
  }
</style>
