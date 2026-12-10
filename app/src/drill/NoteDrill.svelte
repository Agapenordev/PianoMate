<script lang="ts">
  import { act, type View } from '../ipc';
  import Staff from '../music/Staff.svelte';
  import Header from './Header.svelte';
  import Results from './Results.svelte';
  let { view }: { view: View } = $props();
  let width = $state(1200);
  const drill = $derived(view.drill);
</script>

<div class="drill" bind:clientWidth={width}>
  <Header state={drill} {width} />
  <div class="body">
    {#if drill.finished}
      <Results state={drill} again={() => act({ type: 'startReading' })} leave={() => act({ type: 'home' })} />
    {:else}
      <p class="prompt">{drill.prompt}</p>
      <div class="sheet"><Staff items={view.staff} spaces={view.staffSpaces} rows={view.staffRows} marks={view.marks} space={22} /></div>
      <p class="feedback" class:good={drill.feedbackGood}>{drill.feedback}</p>
      <p class="tally">{drill.correct} right first time</p>
    {/if}
  </div>
</div>

<style>
  .drill { height: 100%; display: flex; flex-direction: column; padding: 24px 32px 32px; }
  .body { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 6px; }
  p { margin: 0; text-align: center; }
  .prompt { font-size: 22px; color: var(--ink); }
  .sheet { margin: 16px 0 8px; padding: 16px 32px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--sheet); }
  .feedback { height: 30px; font-size: 16px; font-weight: 500; color: var(--bad); }
  .feedback.good { color: var(--good); }
  .tally { font-size: 12px; color: var(--muted); }
</style>
