<script lang="ts">
  import { act, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import Art from '../widgets/Art.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  let { view }: { view: View } = $props();
  const last = (i: number) => i === view.stages.length - 1 || view.stages[i + 1].partStart;
</script>

<Page>
  <PageTitle title="My road" subtitle={view.goal.blurb} />
  {#each view.stages as stage, i}
    <div class="row" class:part={stage.partStart} class:first={i === 0} class:last={last(i)}>
      {#if stage.partStart}<h2>{stage.part}</h2>{/if}
      <div class="body">
        <!-- Rail -->
        <i class="rail" class:lit={stage.state === 2}></i>
        <i class="node s{stage.state}"></i>
        <button class="card" class:now={stage.state === 1} aria-label={stage.title} onclick={() => act({ type: 'openStage', index: i })}>
          <div class="art" style:opacity={stage.total === 0 ? 0.5 : 1}><Art source={stage.image} emblem={stage.emblem} lit={stage.state === 1} /></div>
          <div class="text">
            <div class="meta">
              <span class="num" class:now={stage.state === 1}>Stage {stage.number}</span>
              <span class:good={stage.state === 2}>{stage.total === 0 ? 'In preparation' : stage.state === 2 ? 'Complete' : stage.state === 1 ? 'You are here' : ''}</span>
            </div>
            <b>{stage.title}</b>
            <small>{stage.source && stage.total > 0 ? stage.source : stage.blurb}</small>
            {#if stage.total > 0}
              <div class="progress">
                <KeyProgress count={stage.total} done={stage.done} current={stage.state === 1 ? stage.done : -1} keyWidth={14} />
                <span>{stage.done} of {stage.total} {stage.total === 1 ? 'lesson' : 'lessons'}</span>
              </div>
            {/if}
          </div>
        </button>
      </div>
    </div>
  {/each}
</Page>

<style>
  .row { position: relative; }
  h2 { margin: 0; height: 60px; padding-top: 20px; font: 400 28px/1.2 var(--serif); color: var(--ink); }
  .row.first h2 { padding-top: 4px; }
  .body { position: relative; height: 128px; padding: 0 0 12px 48px; }
  .rail { position: absolute; left: 15px; top: 0; bottom: 0; width: 2px; background: var(--hairline); }
  .rail.lit { background: var(--muted); }
  .row.first .rail, .row.part .rail { top: 28px; }
  .row.last .rail { bottom: calc(100% - 28px); }
  .row.last.first .rail, .row.last.part .rail { display: none; }
  .node { position: absolute; left: 10px; top: 22px; width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid var(--faint); background: var(--paper); }
  .node.s1 { left: 8px; top: 20px; width: 16px; height: 16px; border: 0; background: var(--accent); }
  .node.s2 { border: 0; background: var(--muted); }
  .card { width: 100%; height: 100%; display: flex; gap: 20px; padding: 12px 24px 12px 12px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); text-align: left; cursor: pointer; transition: background 140ms, border-color 140ms; }
  .card:hover { background: var(--raised); border-color: var(--faint); }
  .card.now { border-color: var(--accent); }
  .art { width: 92px; flex-shrink: 0; }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
  .meta { display: flex; gap: 8px; font-size: 12px; color: var(--muted); }
  .num { font-weight: 500; }
  .num.now { color: var(--accent); }
  .good { color: var(--good); }
  b { font-size: 18px; font-weight: 500; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  small { font-size: 13px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .progress { display: flex; align-items: center; gap: 12px; padding-top: 4px; font-size: 12px; color: var(--muted); }
</style>
