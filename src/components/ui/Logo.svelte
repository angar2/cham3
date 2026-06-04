<script lang="ts">
  // "참참참" 로고 — Black Han Sans + 색수차 글로우 (cham-shared Logo)
  let {
    size = 64,
    color = 'var(--c-cyan)',
    chromatic = true,
  }: { size?: number; color?: string; chromatic?: boolean } = $props();
</script>

<span
  class="logo"
  class:cham-chromatic={chromatic}
  style:--c={color}
  style:font-size="{size}px"
  style:text-shadow={chromatic
    ? null
    : `0 0 24px color-mix(in srgb, var(--c) 60%, transparent)`}>참참참</span
>

<style>
  .logo {
    font-family: var(--f-display);
    color: var(--c);
    letter-spacing: 0.06em;
    line-height: 1;
    display: inline-block;
    white-space: nowrap;
  }
</style>
