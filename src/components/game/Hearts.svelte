<script lang="ts">
  // 목숨 하트 표시 — count/max개 채움 (cham-shared Hearts)
  let {
    count,
    max = 3,
    size = 18,
  }: { count: number; max?: number; size?: number } = $props();
</script>

<div class="hearts" aria-label="목숨 {count}/{max}">
  {#each Array(max) as _, i (i)}
    <svg
      class="heart"
      class:on={i < count}
      width={size}
      height={size}
      viewBox="0 0 24 24"
    >
      <path
        d="M12 21s-7.5-4.9-9.7-9.2C.9 8.6 2.3 5.5 5.3 5.1 7.2 4.8 8.9 5.8 12 8.8c3.1-3 4.8-4 6.7-3.7 3 .4 4.4 3.5 3 6.7C19.5 16.1 12 21 12 21z"
        stroke-width="1.6"
      />
    </svg>
  {/each}
</div>

<style>
  .hearts {
    display: flex;
    gap: 5px;
    align-items: center;
  }
  .heart path {
    fill: none;
    stroke: color-mix(in srgb, var(--c-muted) 50%, transparent);
    transition: all 0.25s;
  }
  .heart.on path {
    fill: var(--c-coral);
    stroke: var(--c-coral);
  }
  .heart.on {
    filter: drop-shadow(
      0 0 5px color-mix(in srgb, var(--c-coral) 60%, transparent)
    );
  }
</style>
