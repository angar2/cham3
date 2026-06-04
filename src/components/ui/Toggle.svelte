<script lang="ts">
  // 스위치 토글 — on/off + 모드 색 글로우 (cham-shared Toggle)
  let {
    on = false,
    color = 'var(--c-cyan)',
    label = '토글',
    onchange,
  }: {
    on?: boolean;
    color?: string;
    label?: string;
    onchange?: (v: boolean) => void;
  } = $props();
</script>

<button
  class="toggle"
  class:on
  style:--c={color}
  role="switch"
  aria-checked={on}
  aria-label={label}
  onclick={() => onchange?.(!on)}
>
  <span class="knob"></span>
</button>

<style>
  .toggle {
    width: 46px;
    height: 27px;
    border-radius: var(--r-pill);
    position: relative;
    cursor: pointer;
    border: 1px solid var(--c-border);
    background: color-mix(in srgb, var(--c-panel-2) 80%, transparent);
    transition: all 0.18s;
    flex: none;
  }
  .toggle.on {
    border-color: var(--c);
    background: color-mix(in srgb, var(--c) 25%, transparent);
  }
  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 21px;
    height: 21px;
    border-radius: 99px;
    background: var(--c-muted);
    transition:
      left 0.18s,
      background 0.18s;
  }
  .toggle.on .knob {
    left: 21px;
    background: var(--c);
    box-shadow: 0 0 10px color-mix(in srgb, var(--c) 70%, transparent);
  }
</style>
