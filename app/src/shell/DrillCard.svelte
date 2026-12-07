<script lang="ts">
  import type { Stat } from '../ipc';
  import Picture from '../widgets/Picture.svelte';
  import Chip from '../widgets/Chip.svelte';
  import Btn from '../widgets/Btn.svelte';
  let { title, blurb, art, levels, level, stats, pick, begin }: { title: string; blurb: string; art: string; levels: string[]; level: number; stats: Stat[]; pick: (i: number) => void; begin: () => void } = $props();
</script>

<section class="card">
  <div class="head">
    <div class="art"><Picture source={art} radius={10} /></div>
    <div><h2>{title}</h2><p>{blurb}</p></div>
  </div>
  <div class="chips">{#each levels as name, i}<Chip text={name} selected={i === level} onclick={() => pick(i)} />{/each}</div>
  <div class="foot">
    {#each stats as stat}<div class="stat"><b>{stat.value}</b><span>{stat.label}</span></div>{/each}
    <div class="grow"></div>
    <Btn primary={false} text="Start a round" onclick={begin} />
  </div>
</section>

<style>
  .card { display: flex; flex-direction: column; gap: 20px; padding: 24px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .head { display: flex; align-items: center; gap: 16px; }
  .art { width: 56px; height: 56px; flex-shrink: 0; }
  h2, p { margin: 0; }
  h2 { font-size: 18px; font-weight: 600; color: var(--ink); margin-bottom: 4px; }
  p { font-size: 14px; color: var(--muted); }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .foot { display: flex; align-items: center; gap: 32px; }
  .stat { display: flex; flex-direction: column; gap: 2px; }
  .stat b { font-size: 22px; font-weight: 500; color: var(--ink); line-height: 1.2; }
  .stat span { font-size: 12px; color: var(--muted); }
  .grow { flex: 1; }
</style>
