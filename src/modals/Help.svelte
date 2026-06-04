<script lang="ts">
  // 규칙 & 인식 팁 모달 (cham-screens HelpModal)
  import Modal from '../components/ui/Modal.svelte';
  import Button from '../components/ui/Button.svelte';

  let { onclose }: { onclose?: () => void } = $props();
</script>

<Modal title="규칙 & 인식 팁" color="var(--c-cyan)" width={480} {onclose}>
  <div class="row">
    <span class="k">기본</span>
    <span class="v"
      >“참! 참! 참!” 마지막 “참!”에 좌·정면·우 중 하나를 동시에 냅니다.</span
    >
  </div>
  <div class="row">
    <span class="k">수비</span>
    <span class="v"
      ><b class="cy">고개</b>로 컴퓨터와 <b>다른</b> 방향을 향해 피하세요.</span
    >
  </div>
  <div class="row">
    <span class="k">공격</span>
    <span class="v"
      ><b class="co">손</b>으로 컴퓨터와 <b>같은</b> 방향을 가리켜 맞히세요.</span
    >
  </div>
  <div class="row">
    <span class="k">목숨</span>
    <span class="v"
      >실패하면 하트가 줄어요. 연속 성공(콤보)이 쌓이면 박자가 빨라집니다.</span
    >
  </div>
  <div class="row last">
    <span class="k">인식 팁</span>
    <span class="v"
      >밝은 곳에서, 얼굴·손이 카메라에 잘 보이게 두면 인식이 좋아져요.</span
    >
  </div>
  {#snippet footer()}
    <Button color="var(--c-cyan)" onclick={onclose}>알겠어요</Button>
  {/snippet}
</Modal>

<style>
  .row {
    display: flex;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid
      color-mix(in srgb, var(--c-border) 50%, transparent);
  }
  .row.last {
    border-bottom: none;
  }
  .k {
    font-family: var(--f-body);
    font-weight: 800;
    font-size: 12px;
    color: var(--c-cyan);
    flex: none;
    width: 64px;
  }
  .v {
    font-family: var(--f-body);
    font-weight: 500;
    font-size: 13px;
    line-height: 1.55;
    color: var(--c-text);
  }
  .v .cy {
    color: var(--c-cyan);
  }
  .v .co {
    color: var(--c-coral);
  }
</style>
