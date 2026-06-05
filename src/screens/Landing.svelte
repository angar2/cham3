<script lang="ts">
  // S1 랜딩 — 로고 + 태그라인 + 시작/규칙 (cham-screens LandingScreen)
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Logo from '../components/ui/Logo.svelte';
  import Button from '../components/ui/Button.svelte';
  import DirMotif from '../components/game/DirMotif.svelte';
  import { camera } from '../lib/stores/camera.svelte';

  let { onstart, onhelp }: { onstart?: () => void; onhelp?: () => void } =
    $props();
  const TAGLINE = '고개와 손으로, 컴퓨터와 겨루는 참참참';
</script>

<ChamStage color="var(--c-cyan)">
  <div class="wrap">
    <div class="cham-pop" style="margin-bottom:14px">
      <DirMotif color="var(--c-muted)" size={18} />
    </div>
    <Logo size={104} />
    <p class="tag">{TAGLINE}</p>
    <div class="cta">
      {#if camera.loadStatus === 'failed'}
        <Button size="lg" color="var(--c-amber)" onclick={() => camera.retry()}>
          다시 시도
        </Button>
      {:else}
        <Button
          size="lg"
          onclick={onstart}
          disabled={camera.loadStatus !== 'ready'}
        >
          {camera.loadStatus === 'ready' ? '시작하기 ▶' : '준비 중…'}
        </Button>
      {/if}
    </div>
    <div class="sub">
      <span class="privacy">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3l7 2.5v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V5.5L12 3z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
          <path
            d="M9 12l2 2 4-4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        영상은 기기 안에서만 처리하고, 저장하지 않아요
      </span>
      <button class="rules" onclick={onhelp}>규칙 보기</button>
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
    text-align: center;
    padding: 24px;
  }
  .tag {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 17px;
    color: var(--c-text);
    margin: 20px 0 0;
    max-width: 420px;
  }
  .cta {
    margin-top: 38px;
  }
  .sub {
    margin-top: 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .privacy {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 12px;
    color: var(--c-muted);
  }
  .rules {
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 12px;
    color: var(--c-blue);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
