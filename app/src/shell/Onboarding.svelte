<script lang="ts">
  import { act, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import Picture from '../widgets/Picture.svelte';
  let { view }: { view: View } = $props();
</script>

<Page column={820}>
  <p class="brand">PianoMate</p>
  <PageTitle title="What do you want to play?" subtitle="Choose where you are heading and PianoMate lays out the road: which skills to build, in which order. You can change it later." />
  {#each view.goals as goal, i}
    <button class="goal" aria-label={goal.title} onclick={() => act({ type: 'pickGoal', index: i })}>
      <div class="pic"><Picture source={goal.image} /></div>
      <div class="text"><b>{goal.title}</b><p>{goal.tagline}</p><small>{goal.meta}</small></div>
    </button>
  {/each}
</Page>

<style>
  .brand { margin: 0 0 16px; font-size: 15px; font-weight: 600; color: var(--muted); }
  .goal { height: 148px; flex-shrink: 0; display: flex; gap: 24px; margin-bottom: 12px; padding: 12px 24px 12px 12px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); text-align: left; cursor: pointer; transition: background 140ms, border-color 140ms; }
  .goal:hover { background: var(--raised); border-color: var(--accent); }
  .pic { width: 220px; flex-shrink: 0; }
  .text { display: flex; flex-direction: column; justify-content: center; gap: 4px; }
  b { font-size: 20px; font-weight: 500; color: var(--ink); }
  p { margin: 0; font-size: 14px; color: var(--muted); }
  small { margin-top: 4px; font-size: 12px; color: var(--faint); }
</style>
