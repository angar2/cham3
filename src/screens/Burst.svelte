<script lang="ts">
  // 신기록 축하 파티클 버스트 (cham-screens Burst)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let { color }: { color?: string } = $props();

  const colors = [
    'var(--c-cyan)',
    'var(--c-blue)',
    'var(--c-coral)',
    '#FFD36B',
  ];
  const parts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const d = 120 + (i % 4) * 26;
    return {
      tx: Math.cos(a) * d,
      ty: Math.sin(a) * d - 40,
      color: colors[i % 4],
      delay: (i % 5) * 0.04,
    };
  });
</script>

<div class="burst">
  {#each parts as p, i (i)}
    <span
      style:--tx="{p.tx}px"
      style:--ty="{p.ty}px"
      style:background={p.color}
      style:animation-delay="{p.delay}s"
    ></span>
  {/each}
</div>

<style>
  .burst {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .burst span {
    position: absolute;
    left: 50%;
    top: 38%;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    animation: chamBurst 1.1s ease-out both;
  }
</style>
