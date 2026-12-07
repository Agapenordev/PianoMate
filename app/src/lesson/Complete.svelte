<script lang="ts">
  import { act, type View } from '../ipc';
  import Btn from '../widgets/Btn.svelte';
  let { view }: { view: View } = $props();
</script>

<div class="complete">
  <p class="title">{view.lessonTitle}</p>
  <h1>Lesson complete</h1>
  <div class="stars">{#each [0, 1, 2] as i}<span class:on={i < view.lessonStars}>{i < view.lessonStars ? '★' : '☆'}</span>{/each}</div>
  <p class="hint">{view.starHint}</p>
  <div class="actions">
    <Btn primary={false} text="Play again" onclick={() => act({ type: 'retry' })} />
    <Btn primary={!view.hasNext} text="Back to my road" onclick={() => act({ type: 'home' })} />
    {#if view.hasNext}<Btn text="Next lesson" onclick={() => act({ type: 'next' })} />{/if}
  </div>
</div>

<style>
  .complete { height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 12px; }
  p, h1 { margin: 0; }
  .title { font-size: 15px; color: var(--muted); }
  h1 { font: 400 64px/1.1 var(--serif); color: var(--ink); }
  .stars { display: flex; gap: 12px; font-size: 40px; color: var(--faint); }
  .stars .on { color: var(--accent); }
  .hint { font-size: 14px; color: var(--muted); }
  .actions { display: flex; gap: 12px; margin-top: 24px; }
</style>
