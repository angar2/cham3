<script lang="ts">
  // 카메라 패널 — 실 거울 스트림 + MediaPipe 랜드마크 오버레이 + 뱃지/랜드마크 토글/방향 인디케이터
  // (cham-shared CameraPanel). 스트림 없을 땐 placeholder 폴백. 방향 분류는 camera.dir로 라이브 연결(Stage 4).
  import type { Snippet } from 'svelte';
  import type { Dir } from '../../lib/design/dirs';
  import { modeColor, dirShift, type Mode } from '../../lib/design/utils';
  import DirIndicator from '../game/DirIndicator.svelte';
  import Toggle from '../ui/Toggle.svelte';
  import { camera } from '../../lib/stores/camera.svelte';
  import { app } from '../../lib/stores/app.svelte';

  let {
    mode,
    user = 'C',
    liveDir = null,
    recog = 'ok',
    phase = 'ready',
    showChrome = true,
    showLandmarks = true,
    radius = 14,
    guide,
  }: {
    mode: Mode;
    user?: Dir;
    liveDir?: Dir | null;
    recog?: 'ok' | 'searching';
    phase?: string;
    showChrome?: boolean;
    showLandmarks?: boolean;
    radius?: number;
    guide?: Snippet;
  } = $props();

  const col = $derived(modeColor(mode));
  const revealed = $derived(phase === 'reveal' || phase === 'result');
  // 라이브 방향: 명시 prop 우선, 없으면 실 스트림의 camera.dir(상시 인식 — PRD 6.4).
  const effLive = $derived<Dir | null>(
    liveDir != null ? liveDir : camera.stream ? camera.dir : null
  );
  const effDir = $derived<Dir>(
    effLive != null ? effLive : revealed ? user : 'C'
  );
  const subjX = $derived(dirShift(effDir) * 2.6); // 피사체 이동(%)
  const indicatorDir = $derived<Dir | null>(
    effLive != null ? effLive : revealed ? user : null
  );

  // attack 손 스켈레톤 점 좌표 (index 2·3 = 검지 = amber 강조)
  const skelDots = [
    [80, 150],
    [72, 120],
    [100, 150],
    [100, 110],
    [118, 150],
    [126, 124],
    [132, 152],
    [142, 134],
    [86, 168],
    [76, 176],
  ];
  const faceMesh = [
    [78, 86],
    [122, 86],
    [100, 100],
    [84, 130],
    [116, 130],
    [100, 140],
    [70, 108],
    [130, 108],
  ];

  // 실 카메라 스트림을 거울(scaleX(-1))로 표시. 스트림 없으면 어두운 배경 폴백.
  let videoEl = $state<HTMLVideoElement | null>(null);
  $effect(() => {
    if (videoEl && videoEl.srcObject !== camera.stream) {
      videoEl.srcObject = camera.stream;
    }
  });

  // video 요소를 store에 등록 + 스트림 들어오면 추론 루프 구동. 언마운트 시 정지.
  $effect(() => {
    camera.attachVideo(videoEl);
    if (videoEl && camera.stream) camera.startLoop();
    return () => {
      camera.stopLoop();
      camera.attachVideo(null);
    };
  });

  // 인식 뱃지 상태 — 실 스트림이면 검출 여부, 아니면 데모 prop.
  const searching = $derived(camera.stream ? !camera.detected : recog !== 'ok');

  // 라이브 랜드마크 그리기 = 화면 허용(showLandmarks prop — 보정화면은 false, TASK-011)
  //   AND 사용자 토글(app.settings.showLandmarks — 게임 화면 우측 상단 스위치, 기본 off).
  // → 게임 화면은 토글 따름, 보정 화면은 항상 숨김(준비 카운트다운 가독성).
  const drawLandmarks = $derived(showLandmarks && app.settings.showLandmarks);
</script>

<div class="cam" style:--col={col} style:border-radius="{radius}px">
  <!-- 실 카메라 거울 영상 (스트림 없을 땐 숨김 → 어두운 배경 폴백) -->
  <video
    class="feed"
    class:on={camera.stream != null}
    bind:this={videoEl}
    autoplay
    playsinline
    muted
  ></video>

  <!-- 인식 오버레이 -->
  {#if camera.stream}
    <svg
      class="overlay live"
      class:dim={!camera.detected}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {#if drawLandmarks}
        {#each camera.landmarks as p, i (i)}
          <circle class="ldot" cx={p.x * 100} cy={p.y * 100} r="0.7" />
        {/each}
      {/if}
    </svg>
  {:else}
    <svg
      class="overlay"
      class:dim={recog !== 'ok'}
      viewBox="0 0 200 240"
      preserveAspectRatio="xMidYMid meet"
      style:transform="translateX({subjX * 0.6}%)"
      aria-hidden="true"
    >
      {#if mode === 'attack'}
        <g
          class="skel"
          stroke-width="2.2"
          fill="none"
          stroke-linecap="round"
          opacity="0.9"
        >
          <path class="line" d="M100 175 L80 150 L72 120" />
          <path
            class="index"
            d="M100 175 L100 150 L100 110"
            stroke-width="3.4"
          />
          <path class="line" d="M100 175 L118 150 L126 124" />
          <path class="line" d="M100 175 L132 152 L142 134" />
          <path class="line" d="M100 175 L86 168 L76 176" />
          {#each skelDots as [cx, cy], i (i)}
            <circle
              class={i === 2 || i === 3 ? 'dot-amber' : 'dot'}
              {cx}
              {cy}
              r="3.2"
              stroke="none"
            />
          {/each}
          <circle
            class="ring"
            cx="100"
            cy="110"
            r="6"
            fill="none"
            stroke-width="2"
          />
        </g>
      {:else}
        <g>
          <rect
            class="line"
            x="58"
            y="58"
            width="84"
            height="100"
            rx="10"
            stroke-width="2.2"
            fill="none"
            opacity="0.9"
          />
          <circle class="dot-amber" cx="100" cy="112" r="4" />
          {#each faceMesh as [cx, cy], i (i)}
            <circle class="dot" {cx} {cy} r="2.2" opacity="0.75" />
          {/each}
          <line
            class="line"
            x1="78"
            y1="86"
            x2="100"
            y2="100"
            stroke-width="1"
            opacity="0.4"
          />
          <line
            class="line"
            x1="122"
            y1="86"
            x2="100"
            y2="100"
            stroke-width="1"
            opacity="0.4"
          />
        </g>
      {/if}
    </svg>
  {/if}

  <!-- 스캔라인 + 비네팅 (거울 영상 느낌) -->
  <div class="scanlines"></div>
  <div class="vignette" style:border-radius="{radius}px"></div>

  {#if showChrome}
    <div class="badge" class:searching>
      <span class="led"></span>
      {searching ? '찾는 중' : '인식됨'}
    </div>
    <DirIndicator dir={indicatorDir} color={col} live={!searching} />
    <!-- 랜드마크 표시 토글 (기본 off) — 그리기만 토글, 인식은 상시 동작 -->
    <div class="ldmk-toggle">
      <span class="ldmk-label">랜드마크 표시</span>
      <Toggle
        on={app.settings.showLandmarks}
        color={col}
        label="랜드마크 표시"
        onchange={(v) => app.updateSettings({ showLandmarks: v })}
      />
    </div>
  {/if}

  {@render guide?.()}
</div>

<style>
  .cam {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: radial-gradient(
      120% 90% at 50% 35%,
      #15314a 0%,
      #0a1726 60%,
      #07101c 100%
    );
  }
  .feed {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scaleX(-1); /* 거울 모드 (PRD 10.4) */
    opacity: 0;
    transition: opacity 0.3s var(--ease);
  }
  .feed.on {
    opacity: 1;
  }
  .overlay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transition: transform 0.26s var(--ease);
    opacity: 1;
  }
  .overlay.dim {
    opacity: 0.35;
  }
  .overlay.live {
    transform: scaleX(-1); /* video 거울과 정합 (PRD 10.4) */
    transition: opacity 0.2s var(--ease);
  }
  .ldot {
    fill: var(--col);
  }
  .line {
    stroke: var(--col);
  }
  .index {
    stroke: var(--c-amber);
  }
  .dot {
    fill: var(--col);
  }
  .dot-amber {
    fill: var(--c-amber);
  }
  .ring {
    stroke: var(--c-amber);
  }
  .scanlines {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0) 0px,
      rgba(0, 0, 0, 0) 2px,
      rgba(0, 0, 0, 0.18) 3px
    );
  }
  .vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 80px rgba(0, 0, 0, 0.55);
  }
  .badge {
    position: absolute;
    top: 12px;
    left: 12px;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 5px 11px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 72%, transparent);
    border: 1px solid color-mix(in srgb, var(--col) 60%, transparent);
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 12px;
    color: var(--col);
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  .badge.searching {
    border-color: color-mix(in srgb, var(--c-amber) 60%, transparent);
    color: var(--c-amber);
  }
  .led {
    width: 7px;
    height: 7px;
    border-radius: 99px;
    background: var(--col);
    box-shadow: 0 0 8px var(--col);
  }
  .badge.searching .led {
    background: var(--c-amber);
    box-shadow: 0 0 8px var(--c-amber);
    animation: chamBlink 1s infinite;
  }
  .ldmk-toggle {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 5px 11px; /* .badge와 동일 box 메트릭 → 높이 일치 */
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 72%, transparent);
    border: 1px solid var(--c-border);
  }
  .ldmk-label {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 12px; /* .badge와 동일 */
    color: var(--c-muted);
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  /* 공용 Toggle을 뱃지 높이에 맞춰 이 컨테이너 한정으로 축소 (원본 46x27 불변) */
  .ldmk-toggle :global(.toggle) {
    width: 30px;
    height: 17px;
  }
  .ldmk-toggle :global(.toggle .knob) {
    width: 13px;
    height: 13px;
    top: 50%;
    transform: translateY(-50%); /* top:2px 고정 대신 수직 중앙 정렬 */
  }
  .ldmk-toggle :global(.toggle.on .knob) {
    left: 13px;
  }
</style>
