<script lang="ts">
  // 수비 모드 방패 아이콘 (cham-shared ShieldIcon)
  let {
    color = 'var(--c-cyan)',
    size = 14,
  }: { color?: string; size?: number } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  style:color
  aria-hidden="true"
>
  <path
    d="M12 3l7 2.5v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V5.5L12 3z"
    stroke="currentColor"
    stroke-width="1.8"
    fill="none"
    stroke-linejoin="round"
  />
</svg>
