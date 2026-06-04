<script lang="ts">
  // 카메라 패널 — 어두운 플레이스홀더 영상 + 인식 오버레이 + 뱃지/MIRROR/방향 인디케이터
  // (cham-shared CameraPanel). B2~B5 바인딩 자리. 실 스트림/랜드마크는 Stage 2~4에서 연결.
  import type { Snippet } from 'svelte';
  import type { Dir } from '../../lib/design/dirs';
  import { modeColor, dirShift, type Mode } from '../../lib/design/utils';
  import DirIndicator from '../game/DirIndicator.svelte';

  let {
    mode,
    user = 'C',
    liveDir = null,
    recog = 'ok',
    phase = 'ready',
    showChrome = true,
    radius = 14,
    guide,
  }: {
    mode: Mode;
    user?: Dir;
    liveDir?: Dir | null;
    recog?: 'ok' | 'searching';
    phase?: string;
    showChrome?: boolean;
    radius?: number;
    guide?: Snippet;
  } = $props();

  const col = $derived(modeColor(mode));
  const revealed = $derived(phase === 'reveal' || phase === 'result');
  const effDir = $derived<Dir>(
    liveDir != null ? liveDir : revealed ? user : 'C'
  );
  const subjX = $derived(dirShift(effDir) * 2.6); // 피사체 이동(%)
  const indicatorDir = $derived<Dir | null>(
    liveDir != null ? liveDir : revealed ? user : null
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
</script>

<div class="cam" style:--col={col} style:border-radius="{radius}px">
  <!-- 피사체(머리/손) 실루엣 -->
  <div
    class="subject"
    style:top={mode === 'attack' ? '46%' : '40%'}
    style:transform="translate(calc(-50% + {subjX}%), -50%)"
  ></div>

  <!-- 인식 오버레이 -->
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
        <path class="index" d="M100 175 L100 150 L100 110" stroke-width="3.4" />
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

  <!-- 스캔라인 + 비네팅 (거울 영상 느낌) -->
  <div class="scanlines"></div>
  <div class="vignette" style:border-radius="{radius}px"></div>

  {#if showChrome}
    <div class="badge" class:searching={recog !== 'ok'}>
      <span class="led"></span>
      {recog === 'ok' ? '인식됨' : '찾는 중'}
    </div>
    <div class="mirror">● MIRROR</div>
    <DirIndicator dir={indicatorDir} color={col} live={recog === 'ok'} />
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
  .subject {
    position: absolute;
    left: 50%;
    width: 52%;
    height: 62%;
    transition: transform 0.26s var(--ease);
    background: radial-gradient(
      50% 50% at 50% 45%,
      rgba(120, 170, 200, 0.32),
      rgba(120, 170, 200, 0) 70%
    );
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
  .mirror {
    position: absolute;
    top: 12px;
    right: 12px;
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 10px;
    color: var(--c-muted);
    letter-spacing: 0.12em;
    opacity: 0.8;
  }
</style>
