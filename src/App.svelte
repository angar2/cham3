<!-- 앱 루트 컴포넌트 — Stage 0a 부트스트랩 동작 확인용 골격 화면 -->
<script lang="ts">
  // 이후 Stage 1(디자인 전환)에서 화면 라우팅/컴포넌트로 대체된다.
</script>

<main>
  <h1>참참참</h1>
  <p class="tag">Cham-Cham-Cham</p>
  <p class="note">부트스트랩 OK — Svelte + Vite + TypeScript</p>
</main>

<style>
  main {
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    text-align: center;
  }
  h1 {
    margin: 0;
    font-size: 3rem;
    letter-spacing: 0.1em;
  }
  .tag {
    margin: 0;
    font-family: ui-monospace, monospace;
    opacity: 0.7;
  }
  .note {
    margin: 0.5rem 0 0;
    font-size: 0.9rem;
    opacity: 0.5;
  }
</style>
