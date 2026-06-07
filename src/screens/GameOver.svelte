<script lang="ts">
  // S6 게임 오버 / 결과 — 통계 + 신기록 연출 + 다시하기/모드/처음 (cham-screens GameOverScreen)
  import type { Mode } from '../lib/design/utils';
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Button from '../components/ui/Button.svelte';
  import Burst from './Burst.svelte';

  let {
    bestCombo = 0,
    totalSuccess = 0,
    best = 0,
    isNewRecord = false,
    onretry,
    onchangemode,
    onhome,
  }: {
    mode?: Mode;
    bestCombo?: number;
    totalSuccess?: number;
    best?: number;
    isNewRecord?: boolean;
    onretry?: () => void;
    onchangemode?: () => void;
    onhome?: () => void;
  } = $props();

  const good = $derived(isNewRecord || bestCombo >= 5);
  const col = $derived(good ? 'var(--c-cyan)' : 'var(--c-coral)');
  const stats = $derived<[string, number, string][]>([
    ['최고 연속', bestCombo, col],
    ['총 성공', totalSuccess, 'var(--c-blue)'],
    ['최고 기록', best, 'var(--c-text)'],
  ]);
</script>

<ChamStage color={col}>
  {#if isNewRecord}
    <Burst color={col} />
  {/if}
  <div class="wrap">
    {#if isNewRecord}
      <div class="record cham-pop">★ 신기록!</div>
    {/if}
    <div class="title cham-bannerin" style:--c={col}>
      {good ? '대단해요!' : '게임 오버'}
    </div>

    <div class="stats">
      {#each stats as [label, value, c], i (i)}
        <div class="stat">
          <div class="val" style:--c={c}>{value}</div>
          <div class="lab">{label}</div>
        </div>
      {/each}
    </div>

    <div class="actions">
      <Button size="lg" color={col} onclick={onretry}>다시 하기 ▶</Button>
      <Button variant="ghost" color="var(--c-blue)" onclick={onchangemode}
        >모드 바꾸기</Button
      >
      <Button variant="quiet" onclick={onhome}>처음으로</Button>
    </div>
  </div>
</ChamStage>

<style>
  .wrap {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 22px;
    padding: 24px;
    text-align: center;
  }
  .record {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 16px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-cyan) 16%, transparent);
    border: 1px solid var(--c-cyan);
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 13px;
    color: var(--c-cyan);
  }
  .title {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 46px;
    color: var(--c);
    letter-spacing: 0.02em;
    white-space: nowrap;
    text-shadow: 0 0 28px color-mix(in srgb, var(--c) 55%, transparent);
  }
  .stats {
    display: flex;
    gap: 14px;
  }
  .stat {
    width: 130px;
    padding: 18px 12px;
    border-radius: var(--r-lg);
    background: color-mix(in srgb, var(--c-panel) 60%, transparent);
    border: 1px solid var(--c-border);
  }
  .val {
    font-family: var(--f-mono);
    font-weight: 800;
    font-size: 34px;
    color: var(--c);
    text-shadow: 0 0 14px color-mix(in srgb, var(--c) 40%, transparent);
  }
  .lab {
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 11px;
    color: var(--c-muted);
    margin-top: 6px;
  }
  .actions {
    display: flex;
    gap: 12px;
    margin-top: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }

  /* 모바일 — stat 고정폭(130px×3=잘림) 제거하고 균등분배(F, TASK-019) */
  @media (max-width: 767px) {
    .stats {
      gap: 10px;
      width: 100%;
    }
    .stat {
      width: auto;
      flex: 1;
      min-width: 0;
      padding: 16px 8px;
    }
  }
</style>
