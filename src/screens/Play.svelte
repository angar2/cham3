<script lang="ts">
  // S5 플레이 — 시네마틱 VS + 라운드 타임라인(데모) + 방향 입력 (cham-play PlayScreen)
  // 데모 타임라인: ready→chant→reveal+lock→result→다음판. 실인식/판정은 Stage 3~6에서 대체.
  import { untrack } from 'svelte';
  import { DIRS, type Dir } from '../lib/design/dirs';
  import {
    modeColor,
    resultCopy,
    type Mode,
    type RoundResult,
  } from '../lib/design/utils';
  import type { Settings } from '../lib/stores/storage';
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
    lives,
    combo,
    best,
    settings,
    paused = false,
    onroundend,
    onpause,
    onhelp,
  }: {
    mode: Mode;
    lives: number;
    combo: number;
    best: number;
    settings: Settings;
    paused?: boolean;
    onroundend?: (won: boolean) => void;
    onpause?: () => void;
    onhelp?: () => void;
  } = $props();

  const col = $derived(modeColor(mode));

  let phase = $state<string>('ready');
  let beat = $state(0);
  let comp = $state<Dir>('C');
  let pick = $state<Dir | null>(null);
  let result = $state<RoundResult>(null);
  let recog = $state<'ok' | 'searching'>('ok');
  let milestone = $state(false);
  let ambiguous = $state(false);
  let roundKey = $state(0);

  // roundToken 패턴 — pickToken은 판정 시점 잔상방지(비반응), locked는 입력 잠금 시각 반영(반응)
  let pickToken: Dir | null = null;
  let locked = $state(false);

  const revealing = $derived(phase === 'reveal' || phase === 'result');
  const ambHint = $derived(
    mode === 'attack' ? '손을 확실히!' : '고개를 확실히!'
  );

  function choose(d: Dir) {
    if (locked) return;
    pick = d;
    pickToken = d;
  }

  // 라운드 타임라인 — 의존성은 roundKey/mode/paused 만 (combo·settings는 untrack)
  $effect(() => {
    void roundKey;
    const m = mode;
    const isPaused = paused;
    if (isPaused) return;

    return untrack(() => {
      const timers: ReturnType<typeof setTimeout>[] = [];
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const T = (fn: () => void, ms: number) =>
        timers.push(setTimeout(fn, reduce ? ms * 0.6 : ms));
      const beatMs = Math.max(300, 520 - combo * 18);

      phase = 'ready';
      beat = 0;
      pick = null;
      pickToken = null;
      locked = false;
      result = null;
      milestone = false;
      ambiguous = false;
      comp = 'C';
      recog = 'searching';

      const cdir = DIRS[Math.floor(Math.random() * 3)];
      T(() => (recog = 'ok'), 300);
      T(() => {
        phase = 'chant';
        beat = 1;
      }, 520);
      T(() => (beat = 2), 520 + beatMs);
      T(
        () => {
          beat = 3;
          phase = 'reveal';
          comp = cdir;
          locked = true;
        },
        520 + beatMs * 2
      );
      T(
        () => {
          const p = pickToken;
          const amb = p == null;
          const eff: Dir = p == null ? 'C' : p;
          const won = !amb && (m === 'attack' ? eff === cdir : eff !== cdir);
          ambiguous = amb;
          result = won ? 'win' : 'lose';
          phase = 'result';
          if (won && (combo + 1) % 5 === 0) milestone = true;
          if (settings.vibrate && navigator.vibrate)
            navigator.vibrate(won ? 30 : [38, 26, 38]);
          onroundend?.(won);
        },
        520 + beatMs * 2 + 440
      );
      T(() => roundKey++, 520 + beatMs * 2 + 440 + 1500);

      return () => timers.forEach(clearTimeout);
    });
  });

  // 방향키 입력
  $effect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') choose('L');
      else if (e.key === 'ArrowRight') choose('R');
      else if (e.key === 'ArrowDown' || e.key === ' ') {
        choose('C');
        if (e.key === ' ') e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<ChamStage color={col}>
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

  <!-- HUD -->
  <div class="hud" style:--c={col}>
    <div class="hud-left">
      <div class="modebadge">
        {#if mode === 'attack'}<SwordIcon color={col} />{:else}<ShieldIcon
            color={col}
          />{/if}
        {mode === 'attack' ? '공격' : '수비'}
      </div>
      <div class="heart-pill"><Hearts count={lives} size={16} /></div>
    </div>
    <div class="spacer"></div>
    <div class="hud-right">
      <div class="stat-pill">
        <span class="lab">COMBO</span>
        <span class="num" class:hot={combo > 0}
          >{String(combo).padStart(2, '0')}</span
        >
      </div>
      <div class="stat-pill">
        <span class="lab">BEST</span>
        <span class="num best">{String(best).padStart(2, '0')}</span>
      </div>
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

  <!-- 구호 -->
  <div class="chant">
    {#each [1, 2, 3] as n (n)}
      {#if beat >= n}
        <span class="word cham-pop" class:big={n === 3} style:--c={col}
          >참{n === 3 ? '!!' : '!'}</span
        >
      {/if}
    {/each}
  </div>

  <!-- 대결 구도 -->
  <div class="versus">
    <PlayArena
      color={col}
      active={revealing}
      ring
      label="컴퓨터"
      sub={mode === 'attack' ? 'CPU · FACE' : 'CPU · HAND'}
    >
      <CharacterSlot
        {mode}
        dir={revealing ? comp : 'C'}
        size={138}
        active={revealing}
        {beat}
      />
    </PlayArena>
    <div class="vs-mid">
      <div class="vs" class:revealing style:--c={col}>VS</div>
      <div class="vs-line" style:--c={col}></div>
    </div>
    <div class="me">
      <div class="cam" style:--edge={recog === 'ok' ? col : 'var(--c-amber)'}>
        <CameraPanel
          {mode}
          user={pick || 'C'}
          liveDir={pick}
          {recog}
          {phase}
          radius={20}
        />
      </div>
      <div class="me-caption">
        <div class="me-label">나</div>
        <div class="me-sub">
          {mode === 'attack' ? '손으로 가리키기' : '고개로 피하기'}
        </div>
      </div>
    </div>
  </div>

  <!-- 하단: 결과/안내 + 입력 -->
  <div class="bottom">
    <div class="banner-slot">
      {#if result}
        {#key `${result}-${combo}`}
          <div
            class="banner {result === 'lose' ? 'cham-shake' : 'cham-bannerin'}"
            style:--c={result === 'win' ? 'var(--c-cyan)' : 'var(--c-coral)'}
          >
            <span class="banner-text"
              >{ambiguous ? ambHint : resultCopy(mode, result)}</span
            >
            {#if milestone}<span class="milestone">콤보 {combo}!</span>{/if}
          </div>
        {/key}
      {:else}
        <span
          class="guide-text"
          class:cham-blink-text={phase === 'chant'}
          style:--c={col}
        >
          마지막 <b>“참!”</b>에 맞춰 {mode === 'attack'
            ? '컴퓨터와 같은 방향'
            : '컴퓨터와 다른 방향'}을 선택하세요
        </span>
      {/if}
    </div>
    <InputRow
      {pick}
      onchoose={choose}
      {locked}
      color={col}
      {comp}
      showComp={revealing}
    />
    <span class="keyhint">방향키 ← ↓ → 또는 클릭</span>
  </div>
</ChamStage>

<style>
  .flash {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .hud {
    position: absolute;
    top: 16px;
    left: 16px;
    right: 16px;
    display: flex;
    align-items: center;
    z-index: 8;
  }
  .hud-left,
  .hud-right {
    display: flex;
    align-items: center;
    gap: 10px;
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
  .chant {
    position: absolute;
    top: 72px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 22px;
    z-index: 6;
    height: 86px;
  }
  .word {
    font-family: var(--f-display);
    font-size: 52px;
    line-height: 1;
    color: var(--c-text);
    text-shadow: 0 0 12px color-mix(in srgb, var(--c-text) 30%, transparent);
  }
  .word.big {
    font-size: 80px;
    color: var(--c);
    text-shadow:
      0 0 34px color-mix(in srgb, var(--c) 90%, transparent),
      0 0 12px color-mix(in srgb, var(--c) 60%, transparent);
  }
  .versus {
    position: absolute;
    top: 150px;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 56px;
  }
  .vs-mid {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .vs {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: 34px;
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
    height: 110px;
    background: linear-gradient(
      color-mix(in srgb, var(--c) 60%, transparent),
      transparent
    );
  }
  .me {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .cam {
    position: relative;
    width: 230px;
    height: 230px;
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
    position: absolute;
    bottom: 22px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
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
  .keyhint {
    font-family: var(--f-mono);
    font-weight: 500;
    font-size: 10px;
    color: color-mix(in srgb, var(--c-muted) 70%, transparent);
    letter-spacing: 0.06em;
  }
</style>
