<script lang="ts">
  // 플레이 대결 한쪽 무대 — 동심원 링 + 글로우 + 캐릭터 슬롯 + 캡션 (cham-play PlayArena)
  import type { Snippet } from 'svelte';

  let {
    color,
    active = false,
    ring = false,
    label,
    sub,
    children,
  }: {
    color: string;
    active?: boolean;
    ring?: boolean;
    label: string;
    sub: string;
    children?: Snippet;
  } = $props();
</script>

<div class="arena">
  <div class="stage" class:active style:--c={color}>
    {#if ring}
      <div class="ring r0"></div>
      <div class="ring r1"></div>
      <div class="ring r2"></div>
    {/if}
    <div class="glow"></div>
    {@render children?.()}
  </div>
  <div class="caption">
    <div class="label" style:--c={color}>{label}</div>
    <div class="sub">{sub}</div>
  </div>
</div>

<style>
  .arena {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .stage {
    position: relative;
    width: clamp(176px, 30vmin, 230px);
    height: clamp(176px, 30vmin, 230px);
    display: grid;
    place-items: center;
  }
  .ring {
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid;
    transition: all 0.3s;
  }
  .r0 {
    inset: 0;
    border-color: color-mix(in srgb, var(--c) 20%, transparent);
  }
  .r1 {
    inset: 15px;
    border-color: color-mix(in srgb, var(--c) 15%, transparent);
  }
  .r2 {
    inset: 30px;
    border-color: color-mix(in srgb, var(--c) 10%, transparent);
  }
  .stage.active .r0 {
    border-color: color-mix(in srgb, var(--c) 50%, transparent);
    box-shadow: 0 0 28px color-mix(in srgb, var(--c) 45%, transparent);
  }
  .stage.active .r1 {
    border-color: color-mix(in srgb, var(--c) 37%, transparent);
  }
  .stage.active .r2 {
    border-color: color-mix(in srgb, var(--c) 24%, transparent);
  }
  .glow {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--c) 7%, transparent),
      transparent 68%
    );
    transition: all 0.3s;
  }
  .stage.active .glow {
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--c) 20%, transparent),
      transparent 68%
    );
  }
  .caption {
    text-align: center;
  }
  .label {
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 14px;
    color: var(--c);
    letter-spacing: 0.04em;
    text-shadow: 0 0 12px color-mix(in srgb, var(--c) 40%, transparent);
  }
  .sub {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 10px;
    color: var(--c-muted);
    letter-spacing: 0.08em;
    margin-top: 3px;
  }
</style>
