<script lang="ts">
  // 카메라 패널 — 실 거울 스트림 + MediaPipe 랜드마크 오버레이 + 뱃지/랜드마크 토글/방향 인디케이터
  // (cham-shared CameraPanel). 스트림 없을 땐 placeholder 폴백. 방향 분류는 camera.dir로 라이브 연결(Stage 4).
  import type { Dir } from '../../lib/design/dirs';
  import { modeColor, dirShift, type Mode } from '../../lib/design/utils';
  import DirIndicator from '../game/DirIndicator.svelte';
  import Toggle from '../ui/Toggle.svelte';
  import { camera } from '../../lib/stores/camera.svelte';
  import { app } from '../../lib/stores/app.svelte';
  import {
    ensureSegmenter,
    segment,
    type SegMask,
  } from '../../lib/recognition/segmenter';
  import { FPS_INTERVALS } from '../../lib/perf/adaptiveFps';

  let {
    mode,
    user = 'C',
    liveDir = null,
    recog = 'ok',
    phase = 'ready',
    showChrome = true,
    showLandmarks = true,
    allowBlur = false,
    radius = 14,
  }: {
    mode: Mode;
    user?: Dir;
    liveDir?: Dir | null;
    recog?: 'ok' | 'searching';
    phase?: string;
    showChrome?: boolean;
    showLandmarks?: boolean;
    allowBlur?: boolean; // 게임 화면(Play)만 배경 블러 허용 (BL-004) — 보정 화면은 false
    radius?: number;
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

  // 비디오 실제 해상도 추적 — 랜드마크 SVG를 영상(object-fit:cover)과 동일 비율/crop으로
  // 정합. 카메라 박스가 눌려도 점 분포가 실제 얼굴을 따라가게 (TASK-019).
  let vidW = $state(0);
  let vidH = $state(0);
  $effect(() => {
    const v = videoEl;
    if (!v) return;
    const read = () => {
      vidW = v.videoWidth || 0;
      vidH = v.videoHeight || 0;
    };
    read();
    v.addEventListener('loadedmetadata', read);
    v.addEventListener('resize', read);
    return () => {
      v.removeEventListener('loadedmetadata', read);
      v.removeEventListener('resize', read);
    };
  });
  // 비디오 메타 도착 전 폴백 100×100(정사각)
  const lmW = $derived(vidW || 100);
  const lmH = $derived(vidH || 100);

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

  // === 배경 블러 (BL-004) ===
  // 활성 조건: 게임 화면 허용 + 설정 토글 ON + 스트림 有 + 저사양 폴백 아님.
  // fpsLevel이 최저 단계면 인식 fps 우선 → 블러 자동 스킵(원본 표시), 토글 상태는 유지.
  const MAX_FPS_LEVEL = FPS_INTERVALS.length - 1;
  // 모바일(터치 기기)은 baseline 추론이 느려 fpsLevel이 최저로 사실상 고정 → 위 폴백이 상시 발동돼
  // 블러가 영구 차단됨(TASK-020/BL-015). 모바일에선 fpsLevel 게이트를 우회해 토글을 존중한다.
  // 데스크탑(마우스 환경)은 기존 저사양 폴백 유지.
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;
  const blurActive = $derived(
    allowBlur &&
      app.settings.showBackgroundBlur &&
      camera.stream != null &&
      (isCoarsePointer || camera.fpsLevel < MAX_FPS_LEVEL)
  );

  let blurCanvas = $state<HTMLCanvasElement | null>(null);

  // 인물 컷아웃 합성 루프 (BL-004 / TASK-020).
  // 배경 블러는 CSS filter로 처리(.feed video) — Canvas 2D ctx.filter='blur()'는 iOS Safari에서
  // 속성은 수용하나 drawImage 렌더에 적용되지 않아(가설 2 확정) 모바일 블러가 안 보였음.
  // 이 캔버스는 마스크로 떠낸 *인물만* 선명하게 그려 블러된 배경 위에 올린다(ctx.filter 미사용).
  $effect(() => {
    if (!blurActive || !blurCanvas || !videoEl) return;
    const SEG_INTERVAL = 66; // ms — 마스크 갱신 빈도(~15fps)
    let raf = 0;
    let alive = true;
    let lastSeg = 0;
    let mask: SegMask | null = null;
    let maskCv: HTMLCanvasElement | null = null; // 마스크 알파 오프스크린

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const v = videoEl;
      const cv = blurCanvas;
      if (!v || !cv || v.readyState < 2) return;
      const w = v.videoWidth;
      const h = v.videoHeight;
      if (!w || !h) return;
      if (cv.width !== w) cv.width = w;
      if (cv.height !== h) cv.height = h;
      const ctx = cv.getContext('2d');
      if (!ctx) return;

      // 마스크 throttle 갱신 (전경=인물 confidence)
      if (t - lastSeg >= SEG_INTERVAL) {
        lastSeg = t;
        const m = segment(v, t);
        if (m) mask = m;
      }

      // 인물 레이어: 마스크로 인물만 선명하게(ctx.filter 미사용). 마스크 부재 시 투명 →
      // 아래 CSS 블러 배경(.feed)이 그대로 비침.
      ctx.clearRect(0, 0, w, h);
      if (mask) {
        maskCv ||= document.createElement('canvas');
        maskCv.width = mask.width;
        maskCv.height = mask.height;
        const mctx = maskCv.getContext('2d');
        if (mctx) {
          // 마스크 → 알파 이미지 (confidence[0] = 전경/인물 확률)
          const img = mctx.createImageData(mask.width, mask.height);
          const d = mask.data;
          for (let i = 0; i < d.length; i++) {
            const j = i * 4;
            img.data[j] = 255;
            img.data[j + 1] = 255;
            img.data[j + 2] = 255;
            img.data[j + 3] = Math.round(d[i] * 255);
          }
          mctx.putImageData(img, 0, 0);
          // 선명 영상 → 인물 영역만 남김(destination-in)
          ctx.globalCompositeOperation = 'source-over';
          ctx.drawImage(v, 0, 0, w, h);
          ctx.globalCompositeOperation = 'destination-in';
          ctx.drawImage(maskCv, 0, 0, w, h);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    };

    ensureSegmenter()
      .then(() => {
        if (alive) raf = requestAnimationFrame(loop);
      })
      .catch((e) => console.warn('[CameraPanel] 세그멘테이션 준비 실패', e));

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
    };
  });
</script>

<div class="cam" style:--col={col} style:border-radius="{radius}px">
  <!-- 실 카메라 거울 영상 (스트림 없을 땐 숨김 → 어두운 배경 폴백) -->
  <!-- blurActive면 배경 블러를 CSS filter로 처리 (canvas ctx.filter는 iOS 미적용 — TASK-020) -->
  <video
    class="feed"
    class:on={camera.stream != null}
    class:blurred={blurActive}
    bind:this={videoEl}
    autoplay
    playsinline
    muted
  ></video>

  <!-- 인물 컷아웃 캔버스 (BL-004) — blurActive일 때만 블러 배경 위에 선명한 인물을 덮음 -->
  <canvas class="blurfeed" class:on={blurActive} bind:this={blurCanvas}
  ></canvas>

  <!-- 인식 오버레이 -->
  {#if camera.stream}
    <svg
      class="overlay live"
      class:dim={!camera.detected}
      viewBox="0 0 {lmW} {lmH}"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {#if drawLandmarks}
        {#each camera.landmarks as p, i (i)}
          <circle class="ldot" cx={p.x * lmW} cy={p.y * lmH} r={lmW * 0.007} />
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
    <!-- 우상단 통합 토글 카드 (배치 B) — 랜드마크 표시 + 배경 블러. 그리기/합성만 토글, 인식은 상시 동작 -->
    <div class="toggle-card">
      <div class="toggle-row">
        <span class="tg-label"
          ><span class="lab-full">랜드마크 표시</span><span class="lab-short"
            >랜드마크</span
          ></span
        >
        <Toggle
          on={app.settings.showLandmarks}
          color={col}
          label="랜드마크 표시"
          onchange={(v) => app.updateSettings({ showLandmarks: v })}
        />
      </div>
      {#if allowBlur}
        <div class="toggle-row">
          <span class="tg-label"
            ><span class="lab-full">배경 블러</span><span class="lab-short"
              >배경블러</span
            ></span
          >
          <Toggle
            on={app.settings.showBackgroundBlur}
            color={col}
            label="배경 블러"
            onchange={(v) => app.updateSettings({ showBackgroundBlur: v })}
          />
        </div>
      {/if}
    </div>
  {/if}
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
    transition:
      opacity 0.3s var(--ease),
      filter 0.3s var(--ease);
  }
  .feed.on {
    opacity: 1;
  }
  /* 배경 블러 (BL-004 / TASK-020) — CSS filter로 처리(iOS Safari ctx.filter 미적용 회피).
     blur가 가장자리를 투명하게 번지게 해 어두운 .cam 배경이 비치는 걸 scale로 살짝 덮는다.
     인물은 위 .blurfeed 캔버스가 선명하게 덮으므로 이 레이어는 배경 전용. */
  .feed.blurred {
    filter: blur(12px);
    transform: scaleX(-1) scale(1.08);
  }
  .blurfeed {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover; /* canvas는 replaced element — video와 동일 cover 적용 */
    transform: scaleX(-1); /* video 거울과 정합 (PRD 10.4) */
    opacity: 0;
    transition: opacity 0.3s var(--ease);
    pointer-events: none;
  }
  .blurfeed.on {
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
  /* 우상단 통합 토글 카드 (배치 B) — 두 토글을 한 박스에 세로 정렬 */
  .toggle-card {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c-panel-2) 78%, transparent);
    border: 1px solid var(--c-border);
  }
  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }
  .tg-label {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 12px; /* .badge와 동일 */
    color: var(--c-muted);
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  /* 공용 Toggle을 카드 높이에 맞춰 이 컨테이너 한정으로 축소 (원본 46x27 불변) */
  .toggle-card :global(.toggle) {
    width: 30px;
    height: 17px;
  }
  .toggle-card :global(.toggle .knob) {
    width: 13px;
    height: 13px;
    top: 50%;
    transform: translateY(-50%); /* top:2px 고정 대신 수직 중앙 정렬 */
  }
  .toggle-card :global(.toggle.on .knob) {
    left: 13px;
  }

  /* 라벨 반응형 — 기본(데스크톱)은 전체 텍스트 */
  .lab-short {
    display: none;
  }

  /* 모바일 컴팩트(TASK-019 C) — 좁은 카메라 박스에 토글 카드 수납(잘림 0):
     라벨 축약 + 폰트·간격·토글 축소 */
  @media (max-width: 767px) {
    .toggle-card {
      top: 10px;
      right: 10px;
      gap: 6px;
      padding: 7px 8px;
    }
    .toggle-row {
      gap: 9px;
    }
    .tg-label {
      font-size: 9.5px;
    }
    .lab-full {
      display: none;
    }
    .lab-short {
      display: inline;
    }
    .toggle-card :global(.toggle) {
      width: 26px;
      height: 15px;
    }
    .toggle-card :global(.toggle .knob) {
      width: 11px;
      height: 11px;
    }
    .toggle-card :global(.toggle.on .knob) {
      left: 12px;
    }
  }
</style>
