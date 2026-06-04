<script lang="ts">
  // 점수 통계 한 칸 — mono 숫자(2자리 0패딩) + 라벨 (cham-shared Stat)
  let {
    label,
    value,
    color = 'var(--c-text)',
  }: { label: string; value: number; color?: string } = $props();
</script>

<div class="stat" style:--c={color}>
  <span class="val">{String(value).padStart(2, '0')}</span>
  <span class="lab">{label}</span>
</div>

<style>
  .stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1;
  }
  .val {
    font-family: var(--f-mono);
    font-weight: 700;
    font-size: 22px;
    color: var(--c);
    text-shadow: 0 0 12px color-mix(in srgb, var(--c) 50%, transparent);
  }
  .lab {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 9px;
    color: var(--c-muted);
    letter-spacing: 0.14em;
    margin-top: 4px;
  }
</style>
