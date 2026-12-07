<script lang="ts">
  import { act, img, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import ProgressBar from '../widgets/ProgressBar.svelte';
  import Check from '../widgets/Check.svelte';
  import Link from '../widgets/Link.svelte';
  let { view }: { view: View } = $props();
  const n = $derived(view.partStages.length);
</script>

<Page>
  <PageTitle title="Today" />

  <!-- The next lesson over the goal's painting: the one bright thing on the page. -->
  <section class="hero" style:background-image={view.goal.image ? `url("${img(view.goal.image)}")` : 'none'}>
    <div class="scrim"></div>
    <div class="top">
      <p class="kicker">{view.nextUp.kicker}</p>
      <h2>{view.nextUp.title}</h2>
      <p class="source">{view.nextUp.source}</p>
    </div>
    <div class="bottom">
      {#if view.nextUp.action}<button class="start" onclick={() => act({ type: 'next' })}>{view.nextUp.action}</button>{/if}
      <div class="goal">
        <p>{view.goal.title}</p>
        <div style:width="240px"><ProgressBar value={view.progress} track="color-mix(in srgb, var(--picture-ink) 20%, transparent)" fill="var(--picture-accent)" /></div>
        <small>{view.progressText}</small>
      </div>
    </div>
  </section>

  <!-- Figures in one strip, not three boxes. -->
  <section class="stats">
    {#each view.stats as stat}<div><b>{stat.value}</b><span>{stat.label}</span></div>{/each}
  </section>

  <div class="pair">
    <section class="surface plan">
      <h3>Today's practice</h3>
      {#each view.plan as item}
        <button class="plan-row" aria-label={item.title} onclick={() => act({ type: 'planItem', kind: item.kind })}>
          <span class="tick" class:done={item.done}>{#if item.done}<Check color="var(--on-ink)" width={10} height={8} />{/if}</span>
          <span class="text"><b class:done={item.done}>{item.title}</b><small>{item.detail}</small></span>
          <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden="true"><path d="M 0 0 L 6 5.5 L 0 11" stroke="currentColor" stroke-width="1.5" /></svg>
        </button>
      {/each}
    </section>
    <section class="surface week">
      <h3>This week</h3>
      <p>{view.weekTotal}</p>
      <div class="bars">
        {#each view.week as day}
          <div class="day">
            <small>{day.minutes > 0 ? day.minutes : ''}</small>
            <div class="slot"><i class:today={day.today} class:some={day.minutes > 0} style:height="max(4px, {Math.min(1, day.minutes / 30) * 100}%)"></i></div>
            <span class:today={day.today}>{day.label}</span>
          </div>
        {/each}
      </div>
    </section>
  </div>

  <!-- The current part of the road -->
  <div class="road-head"><h3>{view.roadTitle}</h3><Link text="See the whole road" onclick={() => act({ type: 'navigate', page: 1 })} /></div>
  <div class="dots">
    {#each view.partStages as stage, i}
      <button class="dot-cell" aria-label={stage.title} onclick={() => act({ type: 'openPartStage', index: i })}>
        <i class="line" style:left={i === 0 ? '50%' : '0'} style:right={i === n - 1 ? '50%' : '0'}></i>
        {#if stage.state === 2 && i < n - 1}<i class="line lit" style:left="50%" style:right="0"></i>{/if}
        {#if stage.state !== 0 && i > 0}<i class="line lit" style:left="0" style:right="50%"></i>{/if}
        <span class="dot s{stage.state}">{#if stage.state === 2}<Check color="var(--on-ink)" width={11} height={8} />{:else}{stage.number}{/if}</span>
      </button>
    {/each}
  </div>
  <p class="road-line">{view.roadLine}</p>
</Page>

<style>
  .hero { position: relative; height: 320px; flex-shrink: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 32px; border-radius: 20px; overflow: hidden; background: var(--picture) center / cover no-repeat; }
  .scrim { position: absolute; inset: 0; background: linear-gradient(90deg, color-mix(in srgb, var(--picture) 95%, transparent) 0%, color-mix(in srgb, var(--picture) 80%, transparent) 45%, color-mix(in srgb, var(--picture) 6%, transparent) 100%); }
  .top, .bottom { position: relative; }
  .top { display: flex; flex-direction: column; gap: 8px; }
  .top p, .top h2, .goal p { margin: 0; }
  .kicker { font-size: 13px; font-weight: 500; color: var(--picture-accent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  h2 { max-width: 520px; font: 400 44px/1.1 var(--serif); color: var(--picture-ink); }
  .source { max-width: 480px; font-size: 15px; color: var(--picture-muted); }
  .bottom { display: flex; align-items: center; gap: 24px; }
  .start { height: 44px; padding: 0 24px; border: 0; border-radius: 10px; background: var(--picture-ink); color: var(--picture); font-size: 15px; font-weight: 500; cursor: pointer; transition: background 140ms; }
  .start:hover { background: color-mix(in srgb, var(--picture-ink), #fff 5%); }
  .start:active { background: color-mix(in srgb, var(--picture-ink), #000 10%); }
  .goal { width: 440px; display: flex; flex-direction: column; gap: 8px; }
  .goal p { font-size: 13px; font-weight: 500; color: var(--picture-ink); }
  .goal small { font-size: 12px; color: var(--picture-muted); }

  .surface { border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .stats { display: flex; height: 88px; margin-top: 16px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .stats div { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding-left: 24px; }
  .stats div + div { border-left: 1px solid var(--hairline); }
  .stats b { font-size: 28px; font-weight: 500; color: var(--ink); line-height: 1.2; }
  .stats span { font-size: 13px; color: var(--muted); }

  .pair { display: flex; gap: 16px; margin-top: 16px; }
  h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); }
  .plan { flex: 3 1 0; display: flex; flex-direction: column; gap: 2px; padding: 20px 12px 12px; }
  .plan h3 { padding: 0 0 8px 12px; }
  .plan-row { height: 56px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; text-align: left; color: var(--faint); cursor: pointer; transition: background 140ms; }
  .plan-row:hover { background: var(--paper-deep); color: var(--ink); }
  .tick { width: 20px; height: 20px; flex-shrink: 0; display: grid; place-items: center; border-radius: 10px; border: 1.5px solid var(--faint); }
  .tick.done { border: 0; background: var(--good); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .text b, .text small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .text b { font-size: 14px; font-weight: 500; color: var(--ink); }
  .text b.done { color: var(--muted); }
  .text small { font-size: 13px; color: var(--muted); }
  .week { flex: 2 1 0; display: flex; flex-direction: column; gap: 4px; padding: 20px 24px 24px; }
  .week p { margin: 0 0 16px; font-size: 13px; color: var(--muted); }
  .bars { flex: 1; min-height: 140px; display: flex; gap: 8px; }
  .day { flex: 1; display: flex; flex-direction: column; gap: 8px; text-align: center; }
  .day small { font-size: 11px; color: var(--muted); height: 16px; }
  .slot { flex: 1; position: relative; }
  .slot i { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 4px; background: var(--paper-deep); transition: height 300ms ease-out; }
  .slot i.some { background: var(--muted); }
  .slot i.today { background: var(--accent); }
  .day span { font-size: 12px; color: var(--muted); }
  .day span.today { font-weight: 600; color: var(--ink); }

  .road-head { display: flex; justify-content: space-between; align-items: baseline; margin-top: 40px; padding-bottom: 12px; }
  .dots { display: flex; }
  .dot-cell { flex: 1; position: relative; height: 32px; padding: 0; border: 0; background: none; cursor: pointer; }
  .line { position: absolute; top: 15px; height: 2px; background: var(--hairline); }
  .line.lit { background: var(--muted); }
  .dot { position: absolute; left: 50%; top: 50%; width: 24px; height: 24px; transform: translate(-50%, -50%); display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--faint); background: var(--paper); font-size: 11px; font-weight: 500; color: var(--muted); }
  .dot-cell:hover .dot.s0 { border-color: var(--ink); }
  .dot.s1 { width: 28px; height: 28px; border: 0; background: var(--accent); color: var(--on-accent); }
  .dot.s2 { border: 0; background: var(--ink); }
  .road-line { margin: 12px 0 0; font-size: 13px; color: var(--muted); }
</style>
