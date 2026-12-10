<script lang="ts">
  import { act, type View } from '../ipc';
  import ChoiceBtn from '../lesson/ChoiceBtn.svelte';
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
      <Results state={drill} again={() => act({ type: 'startEar' })} leave={() => act({ type: 'home' })} />
    {:else}
      <p class="prompt">{drill.prompt}</p>
      <button class="play" aria-label="Play the interval again" onclick={() => act({ type: 'replay' })}>
        <svg width="28" height="32" viewBox="0 0 28 32" aria-hidden="true"><path d="M 0 0 L 28 16 L 0 32 Z" fill="var(--on-ink)" /></svg>
      </button>
      <p class="hint">Listen, then pick its size. Press Space to hear it again.</p>
      <div class="choices">
        {#each view.choices as choice, i}<ChoiceBtn {choice} index={i} onclick={() => act({ type: 'choose', index: i })} />{/each}
      </div>
      <p class="feedback" class:good={drill.feedbackGood}>{drill.feedback}</p>
    {/if}
  </div>
</div>

<style>
  .drill { height: 100%; display: flex; flex-direction: column; padding: 24px 32px 32px; }
  .body { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 22px; }
  p { margin: 0; text-align: center; }
  .prompt { font-size: 22px; color: var(--ink); }
  .play { width: 96px; height: 96px; display: grid; place-items: center; padding: 0 0 0 8px; border: 0; border-radius: 50%; background: var(--ink); cursor: pointer; transition: background 140ms; }
  .play:hover { background: color-mix(in srgb, var(--ink), #000 6%); }
  .hint { font-size: 13px; color: var(--muted); }
  .choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .choices :global(button) { min-width: 96px; }
  .feedback { height: 30px; font-size: 16px; font-weight: 500; color: var(--bad); }
  .feedback.good { color: var(--good); }
</style>
