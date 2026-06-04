<script lang="ts">
  // S2b 권한 거부 복구 — 원인 안내 + 재시도/처음으로 (cham-screens DeniedScreen)
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Button from '../components/ui/Button.svelte';

  let { onretry, onhome }: { onretry?: () => void; onhome?: () => void } =
    $props();

  const causes = [
    '브라우저 주소창의 카메라 아이콘에서 권한을 허용으로 바꿔주세요',
    '다른 앱이 카메라를 쓰고 있다면 종료해 주세요',
    '기기·브라우저의 카메라 설정을 확인해 주세요',
  ];
</script>

<ChamStage color="var(--c-coral)">
  <div class="wrap">
    <div class="icon">
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        fill="none"
        style="color:var(--c-coral)"
      >
        <rect
          x="3"
          y="6"
          width="14"
          height="12"
          rx="2.5"
          stroke="currentColor"
          stroke-width="1.7"
        />
        <path
          d="M17 10l4-2.5v9L17 14"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path
          d="M4 4l16 16"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
      </svg>
    </div>
    <div>
      <div class="title">카메라를 사용할 수 없어요</div>
      <div class="hint">아래를 확인하고 다시 시도해 주세요</div>
    </div>
    <div class="causes">
      {#each causes as c, i (i)}
        <div class="cause">
          <span class="num">{i + 1}</span>
          <span class="txt">{c}</span>
        </div>
      {/each}
    </div>
    <div class="actions">
      <Button variant="quiet" onclick={onhome}>처음으로</Button>
      <Button color="var(--c-coral)" onclick={onretry}>다시 시도 ↻</Button>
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
    text-align: center;
    padding: 24px;
  }
  .icon {
    width: 76px;
    height: 76px;
    border-radius: 20px;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--c-coral) 12%, transparent);
    border: 1.5px solid color-mix(in srgb, var(--c-coral) 50%, transparent);
  }
  .title {
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 24px;
    color: var(--c-coral);
  }
  .hint {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    color: var(--c-muted);
    margin-top: 8px;
  }
  .causes {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(460px, 92%);
    text-align: left;
  }
  .cause {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: var(--r-sm);
    background: color-mix(in srgb, var(--c-panel) 60%, transparent);
    border: 1px solid var(--c-border);
  }
  .num {
    font-family: var(--f-mono);
    font-weight: 700;
    font-size: 12px;
    color: var(--c-coral);
    margin-top: 1px;
  }
  .txt {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    color: var(--c-text);
  }
  .actions {
    display: flex;
    gap: 12px;
    margin-top: 6px;
  }
</style>
