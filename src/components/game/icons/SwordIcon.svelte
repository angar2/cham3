<script lang="ts">
  // 공격 모드 검 아이콘 (cham-shared SwordIcon)
  let {
    color = 'var(--c-coral)',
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
    d="M14.5 4h4.5v4.5L8 19.5l-3.5.5.5-3.5L14.5 4z"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linejoin="round"
  />
  <path
    d="M5 19l-1.5 1.5M9 11l4 4"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
  />
</svg>
