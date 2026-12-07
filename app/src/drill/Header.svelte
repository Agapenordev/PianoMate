<script lang="ts">
  import { act, type DrillState } from '../ipc';
  import Back from '../widgets/Back.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  let { state, width }: { state: DrillState; width: number } = $props();
</script>

<header>
  <div class="side"><Back text="Leave practice" onclick={() => act({ type: 'home' })} /></div>
  <b>{state.title} · {state.level}</b>
  <span class="side count">{state.finished ? 'Done' : `${Math.min(state.count + 1, state.total)} of ${state.total}`}</span>
</header>
<div class="progress">
  <KeyProgress count={state.total} done={state.count} current={state.finished ? -1 : state.count} keyWidth={Math.min(24, (width - 64) / Math.max(1, state.total))} height={18} />
</div>

<style>
  header { height: 32px; display: flex; align-items: center; }
  .side { width: 120px; display: flex; }
  b { flex: 1; min-width: 0; text-align: center; font-size: 15px; font-weight: 500; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .count { justify-content: flex-end; font-size: 13px; color: var(--muted); }
  .progress { display: flex; justify-content: center; margin-top: 16px; }
</style>
