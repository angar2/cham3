<script lang="ts">
  // 컴퓨터 손 플레이스홀더 — 좌/정면/우 사진 스왑(손목 공통 앵커 정렬) + idle/beat/decide 모션
  // (cham-shared FingerPlaceholder 이식)
  import type { Dir } from '../../lib/design/dirs';
  import handCenter from '../../assets/hand-center.png';
  import handLeft from '../../assets/hand-left.png';
  import handRight from '../../assets/hand-right.png';

  let {
    dir = 'C',
    size = 150,
    active = false,
    beat = 0,
  }: { dir?: Dir; size?: number; active?: boolean; beat?: number } = $props();

  // 측정값(원본 px): wx/wy=손목 중심. 균일 스케일 + 손목 공통 앵커로 스왑 시 손목이 안 튀게.
  // 파일명 = 손이 가리키는 화면 방향(거울 기준, PRD 6.1/10.4)과 일치 — dir 그대로 직관 매핑.
  // (TASK-009: 기존 에셋이 파일명↔실제 방향 반대라 컴퓨터 손이 거꾸로 표시돼 정답률 붕괴 →
  //  hand-left/right.png 내용을 실제 방향에 맞게 교정. 이제 hand-left=화면 왼쪽, hand-right=화면 오른쪽.)
  const HAND_POSES: Record<
    Dir,
    { src: string; nw: number; nh: number; wx: number; wy: number }
  > = {
    C: { src: handCenter, nw: 480, nh: 480, wx: 250, wy: 405 },
    L: { src: handLeft, nw: 480, nh: 480, wx: 226, wy: 411 },
    R: { src: handRight, nw: 501, nh: 480, wx: 278, wy: 420 },
  };
  const HAND_REF = { len: 331, wy: 405, cy: 240 };

  const pose = $derived<Dir>(dir === 'L' ? 'L' : dir === 'R' ? 'R' : 'C');
  const s = $derived((size * 1.08) / HAND_REF.len);
  const ax = $derived(size / 2);
  const ay = $derived(size / 2 + (HAND_REF.wy - HAND_REF.cy) * s);
  const cfg = $derived(HAND_POSES[pose]);
  const origin = $derived(`${ax}px ${ay}px`);
  const decideClass = $derived(
    active ? (pose === 'C' ? 'cham-poke' : 'cham-decide') : ''
  );

  // 박자 통통 — beat 1·2 변화 시 bounceKey 증가(결정 중엔 끔), 결정 시 리셋
  let bounceKey = $state(0);
  let prevBeat = 0; // beat는 항상 0에서 시작
  $effect(() => {
    if (beat !== prevBeat) {
      if (!active && (beat === 1 || beat === 2)) bounceKey++;
      prevBeat = beat;
    }
  });
  $effect(() => {
    if (active) bounceKey = 0;
  });
</script>

<div class="finger" class:active style:width="{size}px" style:height="{size}px">
  <!-- 숨긴 프리로더 — 세 자세를 DOM에 두어 스왑 지연 없애기 -->
  <div aria-hidden="true" class="preload">
    <img src={handCenter} alt="" /><img src={handLeft} alt="" /><img
      src={handRight}
      alt=""
    />
  </div>
  {#key pose + (active ? 'a' : 'i')}
    <div class="decide {decideClass}" style:transform-origin={origin}>
      {#key bounceKey}
        <div
          class="bounce"
          class:cham-beat={!active && bounceKey > 0}
          style:transform-origin={origin}
        >
          <img
            src={cfg.src}
            alt=""
            draggable="false"
            style:position="absolute"
            style:width="{cfg.nw * s}px"
            style:height="{cfg.nh * s}px"
            style:left="{ax - cfg.wx * s}px"
            style:top="{ay - cfg.wy * s}px"
          />
        </div>
      {/key}
    </div>
  {/key}
</div>

<style>
  .finger {
    position: relative;
    animation: chamFloat 2.8s ease-in-out infinite;
    filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.35));
  }
  .finger.active {
    animation: none;
    filter: drop-shadow(0 2px 14px rgba(0, 0, 0, 0.45));
  }
  .preload {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
  }
  .decide,
  .bounce {
    position: absolute;
    inset: 0;
  }
  img {
    user-select: none;
    pointer-events: none;
  }
</style>
