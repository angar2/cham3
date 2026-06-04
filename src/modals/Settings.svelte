<script lang="ts">
  // 설정 모달 — 음소거/진동/인식 민감도 (cham-screens SettingsModal)
  import type { Settings, Sensitivity } from '../lib/stores/storage';
  import Modal from '../components/ui/Modal.svelte';
  import Button from '../components/ui/Button.svelte';
  import Toggle from '../components/ui/Toggle.svelte';

  let {
    settings,
    onchange,
    onclose,
  }: {
    settings: Settings;
    onchange?: (patch: Partial<Settings>) => void;
    onclose?: () => void;
  } = $props();

  const segs: [Sensitivity, string][] = [
    ['dull', '둔하게'],
    ['normal', '보통'],
    ['keen', '예민하게'],
  ];
</script>

<Modal title="설정" color="var(--c-cyan)" width={420} {onclose}>
  <div class="line">
    <span class="label">음소거</span>
    <Toggle
      on={settings.mute}
      label="음소거"
      onchange={(v) => onchange?.({ mute: v })}
    />
  </div>
  <div class="line">
    <span class="label">진동</span>
    <Toggle
      on={settings.vibrate}
      color="var(--c-coral)"
      label="진동"
      onchange={(v) => onchange?.({ vibrate: v })}
    />
  </div>
  <div class="sens">
    <div class="sens-title">인식 민감도</div>
    <div class="sens-hint">인식이 둔하거나 예민할 때 조절하세요</div>
    <div class="segs">
      {#each segs as [v, l] (v)}
        <button
          class="seg"
          class:on={settings.sensitivity === v}
          onclick={() => onchange?.({ sensitivity: v })}
        >
          {l}
        </button>
      {/each}
    </div>
  </div>
  {#snippet footer()}
    <Button color="var(--c-cyan)" onclick={onclose}>완료</Button>
  {/snippet}
</Modal>

<style>
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 0;
    border-bottom: 1px solid
      color-mix(in srgb, var(--c-border) 50%, transparent);
  }
  .label {
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 14px;
    color: var(--c-text);
  }
  .sens {
    padding-top: 14px;
  }
  .sens-title {
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 14px;
    color: var(--c-text);
    margin-bottom: 4px;
  }
  .sens-hint {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 11px;
    color: var(--c-muted);
    margin-bottom: 10px;
  }
  .segs {
    display: flex;
    gap: 8px;
  }
  .seg {
    flex: 1;
    padding: 10px 0;
    border-radius: 10px;
    cursor: pointer;
    border: 1px solid var(--c-border);
    background: transparent;
    color: var(--c-muted);
    font-family: var(--f-body);
    font-weight: 700;
    font-size: 13px;
    transition: all 0.16s;
  }
  .seg.on {
    border-color: var(--c-cyan);
    background: color-mix(in srgb, var(--c-cyan) 14%, transparent);
    color: var(--c-cyan);
  }
</style>
