<script lang="ts">
  import type { DrillState } from '../ipc';
  import Btn from '../widgets/Btn.svelte';
  let { state, again, leave }: { state: DrillState; again: () => void; leave: () => void } = $props();
</script>

<section>
  <p class="kicker">Round complete</p>
  <h1>{state.score}</h1>
  <p class="detail">{state.detail}</p>
  <p class="advice">{state.advice}</p>
  <div class="actions">
    <Btn primary={false} text="Done" onclick={leave} />
    <Btn text="Another round" onclick={again} />
  </div>
</section>

<style>
  section { width: 520px; height: 320px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 8px; padding: 32px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); text-align: center; }
  p, h1 { margin: 0; }
  .kicker { font-size: 13px; font-weight: 500; color: var(--muted); }
  h1 { font: 400 64px/1.1 var(--serif); color: var(--ink); }
  .detail { font-size: 14px; color: var(--muted); }
  .advice { font-size: 16px; color: var(--ink); }
  .actions { display: flex; gap: 12px; margin-top: 12px; }
</style>
