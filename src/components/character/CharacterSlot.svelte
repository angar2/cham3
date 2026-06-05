<script lang="ts">
  // 좌측 캐릭터 슬롯 — 수비=컴퓨터 손 / 공격=컴퓨터 얼굴 (cham-shared CharacterPlaceholder)
  // 교체 가능 슬롯: 외부 에셋 도착 시 clip(idle/beat/decide_*) 매핑에 실 애니 연결 (PRD 8.7).
  import type { Dir } from '../../lib/design/dirs';
  import type { Mode } from '../../lib/design/utils';
  import type { Clip } from '../../lib/character/clipMap';
  import FaceCharacter from './FaceCharacter.svelte';
  import FingerCharacter from './FingerCharacter.svelte';

  let {
    mode,
    dir = 'C',
    size = 150,
    active = false,
    beat = 0,
    clip,
  }: {
    mode: Mode;
    dir?: Dir;
    size?: number;
    active?: boolean;
    beat?: number;
    clip?: Clip; // 라운드 상태 매핑(clipForState). 주어지면 active/beat 파생, 없으면 prop 사용.
  } = $props();

  // clip → 더미 모션 파생: decide_* → 결정 강조(active), beat → 박자 까딱, idle → 정지.
  const effActive = $derived(clip ? clip.startsWith('decide') : active);
  const effBeat = $derived(clip ? (clip === 'beat' ? beat : 0) : beat);
</script>

{#if mode === 'attack'}
  <FaceCharacter {dir} {size} active={effActive} color="var(--c-coral)" />
{:else}
  <FingerCharacter {dir} {size} active={effActive} beat={effBeat} />
{/if}
