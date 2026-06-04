<script lang="ts">
  // 좌상단 뒤로 가기 버튼 (cham-screens TopBack)
  let { label = '뒤로', onback }: { label?: string; onback?: () => void } =
    $props();
</script>

<button class="topback" onclick={onback}>‹ {label}</button>

<style>
  .topback {
    position: absolute;
    top: 18px;
    left: 18px;
    z-index: 8;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 70%, transparent);
    border: 1px solid var(--c-border);
    color: var(--c-muted);
    cursor: pointer;
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 12px;
  }
</style>
