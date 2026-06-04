<script lang="ts">
  // S3 모드 선택 — 수비/공격 카드 2종 + 시작 (cham-screens ModeSelectScreen)
  import type { Mode } from '../lib/design/utils';
  import { modeColor } from '../lib/design/utils';
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Button from '../components/ui/Button.svelte';
  import TopBack from '../components/ui/TopBack.svelte';
  import ModeCard from './ModeCard.svelte';

  let {
    mode = null,
    onselect,
    onstart,
    onback,
  }: {
    mode?: Mode | null;
    onselect?: (m: Mode) => void;
    onstart?: () => void;
    onback?: () => void;
  } = $props();

  const col = $derived(mode ? modeColor(mode) : 'var(--c-cyan)');
</script>

<ChamStage color={col}>
  <TopBack {onback} />
  <div class="wrap">
    <div class="head">
      <div class="kicker">SELECT MODE</div>
      <div class="title">모드 선택</div>
    </div>
    <div class="cards">
      <ModeCard kind="defense" selected={mode} {onselect} />
      <ModeCard kind="attack" selected={mode} {onselect} />
    </div>
    <Button size="lg" color={col} disabled={!mode} onclick={onstart}
      >이 모드로 시작 ▶</Button
    >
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
    gap: 26px;
    padding: 24px;
  }
  .head {
    text-align: center;
  }
  .kicker {
    font-family: var(--f-mono);
    font-weight: 700;
    font-size: 12px;
    color: var(--c-muted);
    letter-spacing: 0.2em;
  }
  .title {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 28px;
    color: var(--c-text);
    margin-top: 6px;
  }
  .cards {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    justify-content: center;
  }
</style>
