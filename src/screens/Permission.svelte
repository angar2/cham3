<script lang="ts">
  // S2 카메라 권한 — 모의 권한 바 + 스캐닝 프레임 (cham-screens PermissionScreen)
  // 실제 getUserMedia 연결은 Stage 2. 본 화면은 정적 전환 자리.
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Button from '../components/ui/Button.svelte';
  import DirMotif from '../components/game/DirMotif.svelte';

  let { ongrant, ondeny }: { ongrant?: () => void; ondeny?: () => void } =
    $props();
</script>

<ChamStage color="var(--c-cyan)">
  <!-- 모의 브라우저 권한 바 -->
  <div class="permbar-wrap">
    <div class="permbar cham-modalin">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        style="color:var(--c-text)"
      >
        <rect
          x="3"
          y="6"
          width="14"
          height="12"
          rx="2.5"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M17 10l4-2.5v9L17 14"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
      </svg>
      <div class="permtext">
        <div class="t1">cham3.app 이(가) 카메라를 사용하려고 합니다</div>
        <div class="t2">동작 인식에만 사용 · 영상은 저장되지 않음</div>
      </div>
      <Button size="sm" variant="quiet" onclick={ondeny}>차단</Button>
      <Button size="sm" onclick={ongrant}>허용</Button>
    </div>
  </div>

  <div class="wrap">
    <div class="scanbox">
      <span class="corner tl"></span><span class="corner tr"></span>
      <span class="corner bl"></span><span class="corner br"></span>
      <span class="cham-blink-text"
        ><DirMotif color="var(--c-cyan)" size={20} /></span
      >
      <div class="scanline"></div>
    </div>
    <div>
      <div class="title">카메라로 동작을 인식해요</div>
      <div class="hint">
        위 안내창에서 <b>허용</b>을 눌러 시작하세요 · 저장 안 함
      </div>
    </div>
  </div>
</ChamStage>

<style>
  .permbar-wrap {
    position: absolute;
    top: 18px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    z-index: 9;
  }
  .permbar {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 16px;
    border-radius: var(--r-md);
    width: min(540px, 92%);
    background: var(--c-panel);
    border: 1px solid var(--c-border);
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5);
  }
  .permtext {
    flex: 1;
    line-height: 1.4;
  }
  .t1 {
    font-family: var(--f-body);
    font-weight: 700;
    font-size: 13px;
    color: var(--c-text);
  }
  .t2 {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 11px;
    color: var(--c-muted);
  }
  .wrap {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    text-align: center;
    padding: 24px;
  }
  .scanbox {
    position: relative;
    width: 180px;
    height: 180px;
    border-radius: 20px;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--c-panel-2) 60%, transparent);
    border: 1.5px solid color-mix(in srgb, var(--c-cyan) 40%, transparent);
  }
  .corner {
    position: absolute;
    width: 22px;
    height: 22px;
    border-radius: 3px;
  }
  .tl {
    top: 12px;
    left: 12px;
    border-top: 2px solid var(--c-cyan);
    border-left: 2px solid var(--c-cyan);
  }
  .tr {
    top: 12px;
    right: 12px;
    border-top: 2px solid var(--c-cyan);
    border-right: 2px solid var(--c-cyan);
  }
  .bl {
    bottom: 12px;
    left: 12px;
    border-bottom: 2px solid var(--c-cyan);
    border-left: 2px solid var(--c-cyan);
  }
  .br {
    bottom: 12px;
    right: 12px;
    border-bottom: 2px solid var(--c-cyan);
    border-right: 2px solid var(--c-cyan);
  }
  .scanline {
    position: absolute;
    left: 14px;
    right: 14px;
    top: 50%;
    height: 2px;
    background: var(--c-cyan);
    box-shadow: 0 0 10px var(--c-cyan);
    opacity: 0.8;
    animation: chamScan 2s ease-in-out infinite;
  }
  .title {
    font-family: var(--f-body);
    font-weight: 700;
    font-size: 18px;
    color: var(--c-text);
  }
  .hint {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    color: var(--c-muted);
    margin-top: 6px;
  }
  .hint b {
    color: var(--c-cyan);
  }
</style>
