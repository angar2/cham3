<script lang="ts">
  // 바닥 신스웨이브 원근 그리드 (cham-shared FloorGrid)
  let { color = 'var(--c-cyan)' }: { color?: string } = $props();
</script>

<div class="floor" style:--c={color}></div>

<style>
  .floor {
    position: absolute;
    left: -20%;
    right: -20%;
    bottom: 0;
    height: 44%;
    background-image:
      linear-gradient(
        color-mix(in srgb, var(--c) 26%, transparent) 1px,
        transparent 1px
      ),
      linear-gradient(
        90deg,
        color-mix(in srgb, var(--c) 16%, transparent) 1px,
        transparent 1px
      );
    background-size: 60px 44px;
    transform: perspective(420px) rotateX(64deg);
    transform-origin: bottom center;
    mask-image: linear-gradient(transparent, #000 62%);
    -webkit-mask-image: linear-gradient(transparent, #000 62%);
    pointer-events: none;
  }
</style>
