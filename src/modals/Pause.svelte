<script lang="ts">
  // 일시정지 모달 — 계속/설정/규칙/나가기 (cham-screens PauseModal)
  import Modal from '../components/ui/Modal.svelte';
  import Button from '../components/ui/Button.svelte';

  let {
    onresume,
    onsettings,
    onhelp,
    onhome,
  }: {
    onresume?: () => void;
    onsettings?: () => void;
    onhelp?: () => void;
    onhome?: () => void;
  } = $props();
</script>

<Modal title="일시정지" color="var(--c-cyan)" width={380} onclose={onresume}>
  <p class="msg">게임이 멈췄어요. 무엇을 할까요?</p>
  <div class="col">
    <Button color="var(--c-cyan)" onclick={onresume}>계속하기 ▶</Button>
    <div class="dual">
      <Button variant="quiet" onclick={onsettings}>설정</Button>
      <Button variant="quiet" onclick={onhelp}>규칙</Button>
    </div>
    <Button variant="ghost" color="var(--c-coral)" onclick={onhome}
      >처음으로 나가기</Button
    >
  </div>
</Modal>

<style>
  .msg {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    color: var(--c-muted);
    margin: 0 0 18px;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .col :global(button) {
    width: 100%;
  }
  .dual {
    display: flex;
    gap: 10px;
  }
  .dual :global(button) {
    flex: 1;
  }
</style>
