<script lang="ts">
  import { act, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import Back from '../widgets/Back.svelte';
  import Art from '../widgets/Art.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  import SectionHead from '../widgets/SectionHead.svelte';
  import LessonRow from './LessonRow.svelte';
  let { view }: { view: View } = $props();
  const stage = $derived(view.stage);
</script>

<Page>
  <Back text="My road" onclick={() => act({ type: 'navigate', page: 1 })} />
  <div class="head">
    <div class="art"><Art source={stage.image} emblem={stage.emblem} lit={stage.state === 1} radius={16} /></div>
    <div class="text">
      <p class="kicker">{view.stageKicker}</p>
      <h1>{stage.title}</h1>
      <p class="blurb">{stage.blurb}</p>
      {#if stage.source}<p class="source">Drawn from {stage.source}</p>{/if}
      {#if stage.total > 0}
        <div class="progress">
          <KeyProgress count={stage.total} done={stage.done} current={stage.state === 1 ? stage.done : -1} keyWidth={20} />
          <span>{stage.done} of {stage.total} lessons done</span>
        </div>
      {/if}
    </div>
  </div>
  {#if view.cards.length > 0}<SectionHead title="Lessons" note="The keyboard checks every note" />{/if}
  <div class="lessons">
    {#each view.cards as card, i}<LessonRow {card} onclick={() => act({ type: 'openLesson', index: i })} />{/each}
  </div>
  {#if stage.total === 0}<p class="soon">This stage is still being written. The stages before it are ready to play now.</p>{/if}
</Page>

<style>
  .head { display: flex; gap: 32px; margin: 16px 0 40px; }
  .art { width: 176px; height: 200px; flex-shrink: 0; }
  .text { display: flex; flex-direction: column; justify-content: center; gap: 8px; }
  p, h1 { margin: 0; }
  .kicker { font-size: 13px; font-weight: 500; color: var(--accent); }
  h1 { font: 400 44px/1.1 var(--serif); color: var(--ink); }
  .blurb { font-size: 15px; color: var(--muted); }
  .source { font-size: 14px; color: var(--ink); }
  .progress { display: flex; align-items: center; gap: 12px; padding-top: 8px; font-size: 13px; color: var(--muted); }
  .lessons { padding-top: 8px; }
  .soon { margin: 0; padding-top: 24px; font-size: 16px; color: var(--muted); }
</style>
