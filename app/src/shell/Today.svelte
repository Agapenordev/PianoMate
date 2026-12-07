<script lang="ts">
  import { act, img, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import Art from '../widgets/Art.svelte';
  import Icon from '../widgets/Icon.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  import Link from '../widgets/Link.svelte';
  let { view }: { view: View } = $props();
  const here = $derived(view.stages.find((s) => s.state === 1));
  // Seven stops around the current stage; the whole course is one click away.
  const from = $derived(Math.max(0, Math.min(view.partStages.findIndex((s) => s.state === 1) - 1, view.partStages.length - 7)));
  const stops = $derived(view.partStages.map((stage, i) => ({ stage, i })).slice(from, from + 7));
  // Plan kinds: 0 note reading, 1 lesson, 3 ear training, 4 sight-reading.
  const icons = ['find', 'course', 'rhythm', 'ear', 'play'];
</script>

<Page column={1080}>
  <header>
    <h1>Today</h1>
    <p>{view.goal.title} · {view.progressText}</p>
  </header>

  <!-- Next lesson beside the goal's painting: the one bright thing on the page. -->
  <section class="hero">
    <div class="copy">
      <p class="kicker">{view.nextUp.kicker}</p>
      <h2>{view.nextUp.title}</h2>
      <p class="source">{view.nextUp.source}</p>
      {#if here}
        <div class="progress">
          <KeyProgress count={here.total} done={here.done} current={here.done} keyWidth={Math.min(22, 320 / Math.max(1, here.total))} height={16} />
          <span>{here.done} of {here.total} in this stage</span>
        </div>
      {/if}
      {#if view.nextUp.action}<button class="start" onclick={() => act({ type: 'next' })}>{view.nextUp.action}</button>{/if}
    </div>
    <div class="painting" style:background-image={view.goal.image ? `url("${img(view.goal.image)}")` : 'none'}></div>
  </section>

  <!-- The part of the course the learner is in, as a row of stage medallions. -->
  <div class="head"><h3>{view.roadTitle}</h3><Link text="Open the course" onclick={() => act({ type: 'navigate', page: 1 })} /></div>
  <div class="path">
    {#each stops as { stage, i }}
      <button class="stop s{stage.state}" aria-label={stage.title} onclick={() => act({ type: 'openPartStage', index: i })}>
        <span class="medal"><Art source={stage.image} emblem={stage.emblem} lit={stage.state === 1} radius={999} />
          {#if stage.state === 2}<i class="badge"><Icon name="check" size={12} /></i>{/if}</span>
        <small>Stage {stage.number}</small>
        <b>{stage.title}</b>
      </button>
    {/each}
  </div>
  <p class="line">{view.roadLine}</p>

  <div class="pair">
    <section class="surface plan">
      <h3>Today's practice</h3>
      {#each view.plan as item}
        <button class="row" aria-label={item.title} onclick={() => act({ type: 'planItem', kind: item.kind })}>
          <span class="tile" class:done={item.done}><Icon name={item.done ? 'check' : icons[item.kind] ?? 'play'} size={16} /></span>
          <span class="text"><b class:done={item.done}>{item.title}</b><small>{item.detail}</small></span>
          <Icon name="chevron" size={16} />
        </button>
      {/each}
    </section>
    <section class="surface stats">
      {#each view.stats as stat}<div><b>{stat.value}</b><span>{stat.label}</span></div>{/each}
    </section>
  </div>
</Page>

<style>
  header { display: flex; flex-direction: column; gap: 6px; padding-bottom: 28px; }
  h1, header p { margin: 0; }
  h1 { font: 400 44px/1.1 var(--serif); color: var(--ink); }
  header p { font-size: 14px; color: var(--muted); }

  .hero { height: 340px; display: grid; grid-template-columns: 1fr 1fr; overflow: hidden; border: 1px solid var(--hairline); border-radius: 20px; background: var(--ivory); }
  .copy { display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 36px 40px; }
  .copy p, h2 { margin: 0; }
  .kicker { font-size: 13px; font-weight: 500; color: var(--accent); }
  h2 { font: 400 44px/1.08 var(--serif); color: var(--ink); }
  .source { font-size: 14px; color: var(--muted); }
  .progress { display: flex; align-items: center; gap: 12px; padding: 8px 0 12px; font-size: 12px; color: var(--muted); }
  .start { align-self: flex-start; height: 44px; padding: 0 28px; border: 0; border-radius: 10px; background: var(--ink); color: var(--on-ink); font-size: 15px; font-weight: 500; cursor: pointer; transition: background 140ms; }
  .start:hover { background: color-mix(in srgb, var(--ink), #000 8%); }
  .painting { background: var(--picture) center / cover no-repeat; }

  .head { display: flex; justify-content: space-between; align-items: baseline; margin-top: 40px; padding-bottom: 16px; }
  h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); }
  .path { display: flex; position: relative; }
  /* The line the medallions sit on. */
  .path::before { content: ''; position: absolute; left: 40px; right: 40px; top: 42px; height: 2px; background: var(--hairline); }
  .stop { flex: 1; min-width: 0; position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 0 6px; border: 0; background: none; cursor: pointer; text-align: center; }
  .medal { position: relative; width: 84px; height: 84px; margin-bottom: 8px; padding: 3px; border-radius: 50%; background: var(--paper); box-shadow: 0 0 0 1.5px var(--hairline); transition: box-shadow 140ms; }
  .stop:hover .medal { box-shadow: 0 0 0 1.5px var(--faint); }
  .s1 .medal { box-shadow: 0 0 0 2px var(--accent); }
  .s0 .medal :global(.art) { opacity: 0.55; }
  .badge { position: absolute; right: -2px; bottom: -2px; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%; border: 2px solid var(--paper); background: var(--good); color: var(--on-ink); }
  .stop small { font-size: 11px; color: var(--muted); }
  .s1 small { color: var(--accent); font-weight: 500; }
  .stop b { max-width: 100%; font-size: 13px; font-weight: 500; color: var(--ink); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .s0 b { color: var(--muted); }
  .line { margin: 16px 0 0; font-size: 13px; color: var(--muted); text-align: center; }

  .pair { display: flex; gap: 16px; margin-top: 40px; }
  .surface { border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .plan { flex: 3 1 0; display: flex; flex-direction: column; gap: 2px; padding: 20px 12px 12px; }
  .plan h3 { padding: 0 0 8px 12px; }
  .row { height: 60px; display: flex; align-items: center; gap: 14px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; text-align: left; color: var(--faint); cursor: pointer; transition: background 140ms; }
  .row:hover { background: var(--paper-deep); color: var(--ink); }
  .tile { width: 36px; height: 36px; flex-shrink: 0; display: grid; place-items: center; border-radius: 10px; background: var(--paper-deep); color: var(--muted); }
  .tile.done { background: var(--good-soft); color: var(--good); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .text b, .text small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .text b { font-size: 14px; font-weight: 500; color: var(--ink); }
  .text b.done { color: var(--muted); }
  .text small { font-size: 13px; color: var(--muted); }
  .stats { flex: 2 1 0; display: flex; flex-direction: column; }
  .stats div { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 0 24px; }
  .stats div + div { border-top: 1px solid var(--hairline); }
  .stats b { font: 400 34px/1.1 var(--serif); color: var(--ink); font-variant-numeric: tabular-nums; }
  .stats span { font-size: 13px; color: var(--muted); }
</style>
