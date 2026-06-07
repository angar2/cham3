<script lang="ts">
  // S5 플레이 — 시네마틱 VS + 실 라운드 상태머신(round store) 구동 + 카메라 인식 입력 (cham-play PlayScreen)
  // 데모 타임라인 → round store 구독으로 교체(Stage 5+6). 입력은 카메라 모션으로만.
  import { type Dir } from '../lib/design/dirs';
  import { modeColor, type Mode } from '../lib/design/utils';
  import { round } from '../lib/stores/round.svelte';
  import { camera } from '../lib/stores/camera.svelte';
  import { game } from '../lib/stores/game.svelte';
  import { app } from '../lib/stores/app.svelte';
  import { sound } from '../lib/audio/sound.svelte';
  import { fireHaptic } from '../lib/audio/haptics';
  import { clipForState } from '../lib/character/clipMap';
  import ChamStage from '../components/ui/ChamStage.svelte';
  import Hearts from '../components/game/Hearts.svelte';
  import HudIconBtn from '../components/game/HudIconBtn.svelte';
  import ShieldIcon from '../components/game/icons/ShieldIcon.svelte';
  import SwordIcon from '../components/game/icons/SwordIcon.svelte';
  import CharacterSlot from '../components/character/CharacterSlot.svelte';
  import CameraPanel from '../components/camera/CameraPanel.svelte';
  import PlayArena from './PlayArena.svelte';
  import InputRow from './InputRow.svelte';

  let {
    mode,
    onpause,
    onhelp,
  }: {
    mode: Mode;
    onpause?: () => void;
    onhelp?: () => void;
  } = $props();

  const col = $derived(modeColor(mode));

  // round store 상태 → 화면 단계 매핑
  function mapPhase(s: string): string {
    if (s === 'CHANT') return 'chant';
    if (s === 'REVEAL' || s === 'CAPTURE' || s === 'JUDGE') return 'reveal';
    if (s === 'RESULT_WIN' || s === 'RESULT_LOSE' || s === 'ROUND_GAP')
      return 'result';
    return 'ready';
  }

  const phase = $derived(mapPhase(round.state));
  const beat = $derived(round.beat);
  const comp = $derived(round.comp);
  const milestone = $derived(round.milestone);
  const ambiguous = $derived(round.ambiguous);
  // round.result(win/lose/ambiguous) → 배너용 win/lose/null
  const result = $derived<'win' | 'lose' | null>(
    round.result === 'win' ? 'win' : round.result == null ? null : 'lose'
  );
  const inGap = $derived(round.state === 'ROUND_GAP');
  const inReady = $derived(round.state === 'ROUND_READY');
  const preparing = $derived(round.preparing); // 진입 준비 텀 진행 중 (BL-012)
  // 중립(정면/손 가운데) 미응시 → 진행 방법 안내. ROUND_GAP 자동 전환 대기 +
  // 준비 텀 시작 보류(BL-012, 준비 전 정면 미응시) 공용.
  const awaitingNeutral = $derived(
    (inGap || (inReady && !preparing)) && camera.dir !== 'C'
  );
  const neutralPrompt = $derived(
    mode === 'attack'
      ? '손을 가운데에 위치시켜주세요'
      : '얼굴을 정면에 위치시켜 주세요'
  );
  const revealing = $derived(phase === 'reveal' || phase === 'result');
  const pick = $derived<Dir | null>(camera.dir); // 라이브 인식 방향(표시용)
  const recog = $derived<'ok' | 'searching'>(
    camera.detected ? 'ok' : 'searching'
  );
  const ambHint = $derived(
    mode === 'attack' ? '손을 확실히!' : '고개를 확실히!'
  );
  const bannerCopy = $derived(
    result === 'win'
      ? mode === 'attack'
        ? '맞혔다!'
        : '잘 피했다!'
      : ambiguous
        ? ambHint
        : mode === 'attack'
          ? '놓쳤다!'
          : '걸렸다!'
  );

  // 캐릭터 클립 — 라운드 상태 매핑(에셋 교체 경계, PRD 8.7)
  const charClip = $derived(clipForState(round.state, comp, beat));
  const charDir = $derived<Dir>(charClip.startsWith('decide') ? comp : 'C');

  // 모바일에선 참봇 캐릭터를 축소해 카메라에 세로 공간 양보 (TASK-019 D)
  let vw = $state(typeof window !== 'undefined' ? window.innerWidth : 1024);
  $effect(() => {
    const onResize = () => (vw = window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  });
  const charSize = $derived(vw <= 767 ? 92 : 138);

  // 사운드 트리거 — 박자(참/참!!) (PRD 8.4/8.6)
  let prevBeat = 0;
  $effect(() => {
    const b = round.beat;
    if (b !== prevBeat) {
      if (b === 1 || b === 2) sound.play('beat');
      else if (b === 3) sound.play('accent');
      prevBeat = b;
    }
  });

  // 사운드 + 햅틱 트리거 — 판정 결과/마일스톤 (PRD 8.5/8.6)
  let prevResult: string | null = null;
  $effect(() => {
    const r = round.result;
    if (r !== prevResult) {
      if (r === 'win') {
        sound.play('win');
        fireHaptic('win', { enabled: app.settings.vibrate });
        if (round.milestone) sound.play('milestone');
      } else if (r === 'lose' || r === 'ambiguous') {
        sound.play('lose');
        fireHaptic('lose', { enabled: app.settings.vibrate });
      }
      prevResult = r;
    }
  });
</script>

<ChamStage color={col}>
  <div class="play">
    <!-- 최종 "참!!" 방향 플래시 -->
    {#if beat >= 3 && phase === 'reveal'}
      {#key comp}
        <div
          class="flash cham-flash"
          style:--c={col}
          style:background={comp === 'L'
            ? 'linear-gradient(90deg, color-mix(in srgb, var(--c) 50%, transparent), transparent 40%)'
            : comp === 'R'
              ? 'linear-gradient(270deg, color-mix(in srgb, var(--c) 50%, transparent), transparent 40%)'
              : 'radial-gradient(50% 50% at 50% 42%, color-mix(in srgb, var(--c) 45%, transparent), transparent 65%)'}
        ></div>
      {/key}
    {/if}

    <!-- HUD (상단 고정 바) -->
    <div class="hud" style:--c={col}>
      <div class="hud-left">
        <div class="modebadge">
          {#if mode === 'attack'}<SwordIcon color={col} />{:else}<ShieldIcon
              color={col}
            />{/if}
          {mode === 'attack' ? '공격' : '수비'}
        </div>
        <div class="heart-pill"><Hearts count={game.lives} size={16} /></div>
      </div>
      <div class="spacer"></div>
      <div class="hud-stats">
        <div class="stat-pill">
          <span class="lab">COMBO</span>
          <span class="num" class:hot={game.combo > 0}
            >{String(game.combo).padStart(2, '0')}</span
          >
        </div>
        <div class="stat-pill">
          <span class="lab">BEST</span>
          <span class="num best">{String(game.best).padStart(2, '0')}</span>
        </div>
      </div>
      <div class="hud-btns">
        <HudIconBtn label="도움말" onclick={onhelp}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              stroke-width="1.7"
            />
            <path
              d="M9.5 9.5a2.5 2.5 0 113.5 2.3c-.8.4-1 .8-1 1.7M12 17h.01"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
        </HudIconBtn>
        <HudIconBtn label="일시정지" onclick={onpause}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect
              x="6"
              y="5"
              width="4"
              height="14"
              rx="1.5"
              fill="currentColor"
            />
            <rect
              x="14"
              y="5"
              width="4"
              height="14"
              rx="1.5"
              fill="currentColor"
            />
          </svg>
        </HudIconBtn>
      </div>
    </div>

    <!-- 대결 무대 — PC/태블릿 좌우 2분할 · 모바일 세로 상하분할 (PRD 9.6) -->
    <div class="stage-main">
      <!-- 게임 연출 패널 (PC/태블릿 좌 55 · 모바일 위) -->
      <section class="game-panel">
        <div class="chant">
          {#if preparing}
            <!-- 진입 준비 텀(BL-012) — 곧바로 시작하지 않고 준비 신호 표시 -->
            <span class="word big cham-pop" style:--c={col}>준비!</span>
          {:else}
            {#each [1, 2, 3] as n (n)}
              {#if beat >= n}
                <span class="word cham-pop" class:big={n === 3} style:--c={col}
                  >참{n === 3 ? '!!' : '!'}</span
                >
              {/if}
            {/each}
          {/if}
        </div>
        <PlayArena
          color={col}
          active={revealing}
          ring
          label="참봇"
          sub={mode === 'attack' ? '참봇 · FACE' : '참봇 · HAND'}
        >
          <CharacterSlot
            {mode}
            dir={charDir}
            size={charSize}
            clip={charClip}
            {beat}
          />
        </PlayArena>
      </section>

      <!-- VS 구분 (PC/태블릿 세로선 · 모바일 가로선) -->
      <div class="vs-divider">
        <div class="vs" class:revealing style:--c={col}>VS</div>
        <div class="vs-line" style:--c={col}></div>
      </div>

      <!-- 카메라 패널 (PC/태블릿 우 45 · 모바일 아래) -->
      <section class="cam-panel">
        <div class="cam" style:--edge={recog === 'ok' ? col : 'var(--c-amber)'}>
          <CameraPanel {mode} {recog} {phase} radius={20} allowBlur />
        </div>
        <div class="me-caption">
          <div class="me-label">나</div>
          <div class="me-sub">
            {mode === 'attack' ? '손으로 가리키기' : '고개로 피하기'}
          </div>
        </div>
      </section>
    </div>

    <!-- 하단: 결과/안내 + 입력 -->
    <div class="bottom">
      <div class="banner-slot">
        {#if awaitingNeutral}
          <span class="neutral-prompt" style:--c={col}>{neutralPrompt}</span>
        {:else if result}
          {#key `${result}-${game.combo}`}
            <div
              class="banner {result === 'lose'
                ? 'cham-shake'
                : 'cham-bannerin'}"
              style:--c={result === 'win' ? 'var(--c-cyan)' : 'var(--c-coral)'}
            >
              <span class="result-icon" aria-hidden="true"
                >{result === 'win' ? '✓' : ambiguous ? '!' : '✗'}</span
              >
              <span class="banner-text">{bannerCopy}</span>
              {#if milestone}<span class="milestone">콤보 {game.combo}!</span
                >{/if}
            </div>
          {/key}
        {:else}
          <span
            class="guide-text"
            class:cham-blink-text={phase === 'chant'}
            style:--c={col}
          >
            마지막 <b>“참!”</b>에 맞춰 {mode === 'attack'
              ? '참봇과 같은 방향'
              : '참봇과 다른 방향'}을 선택하세요
          </span>
        {/if}
      </div>
      <InputRow
        {pick}
        onchoose={() => {}}
        locked={true}
        color={col}
        {comp}
        showComp={revealing}
      />
    </div>
  </div>
</ChamStage>

<style>
  /* 반응형 flow 루트 — ChamStage(.root) 채움. 세로 스택: HUD / 무대 / 하단 (Stage 8) */
  .play {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    padding: clamp(10px, 2vmin, 18px);
    /* BL-009 — 방향 버튼이 화면 바닥에 붙지 않게 하단 여백 확대 */
    padding-bottom: clamp(22px, 4vh, 44px);
    gap: clamp(6px, 1.4vh, 12px);
  }
  .flash {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 3;
  }
  .hud {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    z-index: 8;
  }
  .hud-left,
  .hud-stats,
  .hud-btns {
    display: flex;
    align-items: center;
    gap: clamp(6px, 1vw, 10px);
  }
  .spacer {
    flex: 1;
  }
  .modebadge {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 13px;
    border-radius: var(--r-pill);
    border: 1px solid var(--c);
    background: color-mix(in srgb, var(--c) 14%, transparent);
    color: var(--c);
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 12px;
    box-shadow: 0 0 12px color-mix(in srgb, var(--c) 30%, transparent);
  }
  .heart-pill {
    padding: 7px 12px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 70%, transparent);
    border: 1px solid var(--c-border);
  }
  .stat-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--c-panel-2) 70%, transparent);
    border: 1px solid var(--c-border);
  }
  .stat-pill .lab {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 9px;
    color: var(--c-muted);
    letter-spacing: 0.12em;
  }
  .stat-pill .num {
    font-family: var(--f-mono);
    font-weight: 700;
    font-size: 17px;
    color: var(--c-text);
  }
  .stat-pill .num.hot {
    color: var(--c);
  }
  .stat-pill .num.best {
    color: var(--c-blue);
  }
  /* 무대 메인 — PC/태블릿 좌우 2분할(게임55/카메라45) · 모바일 세로 상하분할 (PRD 9.6) */
  .stage-main {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: stretch;
    gap: clamp(8px, 2vw, 28px);
  }
  .game-panel {
    flex: 50;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(6px, 2vh, 18px);
    position: relative;
  }
  .cam-panel {
    flex: 50;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(8px, 1.4vh, 12px);
  }
  .vs-divider {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .chant {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: clamp(10px, 2vw, 22px);
    min-height: clamp(44px, 8vh, 86px);
  }
  .word {
    font-family: var(--f-display);
    font-size: clamp(30px, 5.2vmin, 52px);
    line-height: 1;
    color: var(--c-text);
    text-shadow: 0 0 12px color-mix(in srgb, var(--c-text) 30%, transparent);
  }
  .word.big {
    font-size: clamp(46px, 8vmin, 80px);
    color: var(--c);
    text-shadow:
      0 0 34px color-mix(in srgb, var(--c) 90%, transparent),
      0 0 12px color-mix(in srgb, var(--c) 60%, transparent);
  }
  .vs {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: clamp(22px, 3vmin, 34px);
    color: var(--c-text);
    opacity: 0.9;
    text-shadow: 0 0 18px color-mix(in srgb, var(--c) 50%, transparent);
    transform: scale(1);
    transition: transform 0.25s;
  }
  .vs.revealing {
    transform: scale(1.12);
  }
  .vs-line {
    width: 1px;
    height: clamp(60px, 14vh, 110px);
    background: linear-gradient(
      color-mix(in srgb, var(--c) 60%, transparent),
      transparent
    );
  }
  .cam {
    position: relative;
    width: 100%;
    max-width: clamp(220px, 42vh, 420px);
    aspect-ratio: 1 / 1;
    border-radius: var(--r-2xl);
    overflow: hidden;
    border: 1.5px solid color-mix(in srgb, var(--edge) 70%, transparent);
    box-shadow: 0 0 24px color-mix(in srgb, var(--edge) 26%, transparent);
  }
  .me-caption {
    text-align: center;
  }
  .me-label {
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 14px;
    color: var(--c-text);
  }
  .me-sub {
    font-family: var(--f-mono);
    font-weight: 600;
    font-size: 10px;
    color: var(--c-muted);
    letter-spacing: 0.08em;
    margin-top: 3px;
  }
  .bottom {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    /* BL-008 — 결과 메시지 박스와 방향 버튼 사이 간격 확대 */
    gap: clamp(16px, 3vh, 28px);
    z-index: 7;
  }
  .banner-slot {
    height: 44px;
    display: flex;
    align-items: center;
  }
  .banner {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 24px;
    border-radius: var(--r-md);
    background: color-mix(in srgb, var(--c) 16%, transparent);
    border: 1.5px solid var(--c);
    box-shadow: 0 0 24px color-mix(in srgb, var(--c) 40%, transparent);
  }
  /* 색 외 단서 — 승/패/모호 아이콘 병기 (PRD 9.7 색맹 대비) */
  .result-icon {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 22px;
    line-height: 1;
    color: var(--c);
  }
  .banner-text {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 24px;
    color: var(--c);
    white-space: nowrap;
    text-shadow: 0 0 16px color-mix(in srgb, var(--c) 70%, transparent);
  }
  .milestone {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 16px;
    color: var(--c-amber);
    text-shadow: 0 0 14px color-mix(in srgb, var(--c-amber) 70%, transparent);
  }
  .guide-text {
    font-family: var(--f-body);
    font-weight: 600;
    font-size: 14px;
    color: var(--c-muted);
  }
  .guide-text b {
    color: var(--c);
  }
  /* ROUND_GAP 중립 미응시 안내 — 진행 방법 유도 (BL-005) */
  .neutral-prompt {
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 21px;
    color: var(--c);
    text-shadow: 0 0 16px color-mix(in srgb, var(--c) 60%, transparent);
  }

  /* ── 태블릿 (768~1023) — 좌우 2분할 유지 + 여백 축소 (PRD 9.6) ── */
  @media (max-width: 1023px) and (min-width: 768px) {
    .stage-main {
      gap: 14px;
    }
    .stat-pill {
      padding: 5px 11px;
    }
  }

  /* ── 모바일 (<768, 세로) — 상하분할 + 컨트롤 최소화 (PRD 9.6) ── */
  @media (max-width: 767px) {
    /* 하단 여백 축소 — InputRow 숨김 + safe-area(App)로 BL-009의 큰 padding-bottom
       불필요. 메시지 아래 여백 줄여 카메라 세로 확보 (TASK-019) */
    .play {
      padding-left: 8px;
      padding-right: 8px;
      padding-bottom: clamp(8px, 1.5vh, 16px);
    }
    /* HUD 1행 — 칩 축소해 모드·하트·COMBO·BEST를 좌측, 도움말·일시정지를 우측에
       한 줄로 배치(세로 공간 확보 → 카메라 확대). (A, TASK-019) */
    .hud {
      gap: 6px; /* 1행 그룹 간격 (nowrap은 flex 기본값) */
    }
    .hud-stats {
      order: 1; /* 모드·하트 옆(좌측 그룹)으로 합류 */
    }
    .spacer {
      order: 2;
    }
    .hud-btns {
      order: 3;
    }
    .hud-left,
    .hud-stats,
    .hud-btns {
      gap: 6px;
    }
    /* 무대 세로 + 카메라(위)/참봇·chant(아래) 스왑 (D+H, TASK-019) */
    .stage-main {
      flex-direction: column;
      gap: clamp(4px, 1.4vh, 10px);
    }
    .cam-panel {
      order: 1;
      flex: 1 1 auto; /* 카메라가 핵심 입력 — 남은 세로 확보 (min-height:0은 기본 규칙서 상속) */
    }
    .game-panel {
      order: 3;
      flex: 0 0 auto; /* 참봇+chant는 콘텐츠 크기만 — 카메라에 공간 양보 */
    }
    /* chant 높이를 "참!!"(.big, clamp 46~80) 기준으로 고정 — 참!→참!! 전환 시
       chant가 늘어나며 위쪽 카메라가 출렁이던 문제 방지. 항상 .big을 수용하는 값(9vmin > 8vmin). (B, TASK-019) */
    .chant {
      min-height: clamp(48px, 9vmin, 66px);
    }
    /* VS 구분: 가운데(order 2) + 가로선 전환 */
    .vs-divider {
      order: 2;
      flex-direction: row;
      gap: 10px;
    }
    .vs-line {
      width: clamp(50px, 30vw, 140px);
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent,
        color-mix(in srgb, var(--c) 60%, transparent),
        transparent
      );
    }
    .cam {
      /* 참봇·캡션과 공존하며 정사각 유지 (TASK-019 D) */
      max-width: min(82vw, 48vh);
    }
    /* COMBO·BEST 칩 축소 — 1행 합류 위해 패딩·폰트 줄임 */
    .stat-pill {
      padding: 4px 8px;
      gap: 5px;
    }
    .stat-pill .lab {
      font-size: 8px;
    }
    .stat-pill .num {
      font-size: 14px;
    }
    /* 모드뱃지 — 1행 폭 압박에 텍스트가 세로로 깨지지 않게 폰트 축소 + 줄바꿈/축소 방지 */
    .modebadge {
      padding: 6px 9px;
      font-size: 11px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    /* 하단 보조 안내·캡션 최소화 */
    .me-sub {
      display: none;
    }
  }
</style>
