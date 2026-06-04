<script lang="ts">
  // 좌측 캐릭터 슬롯 — 수비=컴퓨터 손 / 공격=컴퓨터 얼굴 (cham-shared CharacterPlaceholder)
  // 교체 가능 슬롯: Post-MVP 외부 에셋이 같은 자리·크기로 교체됨.
  import type { Dir } from '../../lib/design/dirs';
  import type { Mode } from '../../lib/design/utils';
  import FaceCharacter from './FaceCharacter.svelte';
  import FingerCharacter from './FingerCharacter.svelte';

  let {
    mode,
    dir = 'C',
    size = 150,
    active = false,
    beat = 0,
  }: {
    mode: Mode;
    dir?: Dir;
    size?: number;
    active?: boolean;
    beat?: number;
  } = $props();
</script>

{#if mode === 'attack'}
  <FaceCharacter {dir} {size} {active} color="var(--c-coral)" />
{:else}
  <FingerCharacter {dir} {size} {active} {beat} />
{/if}
