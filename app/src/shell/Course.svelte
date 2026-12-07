<script lang="ts">
  import { act, img, type View } from '../ipc';
  import Icon from '../widgets/Icon.svelte';
  import Btn from '../widgets/Btn.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  import ProgressBar from '../widgets/ProgressBar.svelte';
  // The course as a book: the outline of every stage on the left, the open stage and its lessons on the right.
  let { view }: { view: View } = $props();
  const stage = $derived(view.stage);
  const next = $derived(view.cards.findIndex((c) => !c.done));
  const stars = (n: number) => [1, 2, 3].map((s) => (n >= s ? '★' : '☆')).join('');
</script>

<div class="course">
  <aside>
    <header>
      <h1>Course</h1>
      <p>{view.goal.title}</p>
      <ProgressBar value={view.progress} />
      <small>{view.progressShort}</small>
    </header>
    <ol>
      {#each view.stages as s, i}
        {#if s.partStart}<li class="part">{s.part}</li>{/if}
        <li>
          <button class="stage" class:open={s.number === stage.number} aria-label={s.title} onclick={() => act({ type: 'openStage', index: i })}>
            <span class="node s{s.state}">{#if s.state === 2}<Icon name="check" size={14} />{:else}{s.number}{/if}</span>
            <span class="name">{s.title}</span>
            <small>{s.total === 0 ? 'Soon' : `${s.done}/${s.total}`}</small>
          </button>
        </li>
      {/each}
    </ol>
  </aside>

  <section class="unit">
    <div class="column">
      <!-- The stage's painting is the bright moment of the page. -->
      <div class="banner" style:background-image={stage.image && !stage.emblem ? `url("${img(stage.image)}")` : 'none'}>
        {#if stage.emblem}<span class="emblem">{stage.emblem}</span>{/if}
        <div class="scrim"></div>
        <div class="over">
          <p class="kicker">{view.stageKicker}</p>
          <h2>{stage.title}</h2>
        </div>
      </div>
      <p class="blurb">{stage.blurb}</p>
      {#if stage.source}<p class="source">Drawn from {stage.source}</p>{/if}
      {#if stage.total > 0}
        <div class="progress">
          <KeyProgress count={stage.total} done={stage.done} current={stage.state === 1 ? stage.done : -1} keyWidth={20} />
          <span>{stage.done} of {stage.total} lessons done</span>
        </div>
      {/if}

      {#if view.cards.length > 0}
        <h3>Lessons</h3>
        <ol class="lessons">
          {#each view.cards as card, i}
            <li class:done={card.done} class:next={i === next}>
              <span class="dot">{#if card.done}<Icon name="check" size={14} />{:else}{card.number}{/if}</span>
              <button class="lesson" aria-label={card.title} onclick={() => act({ type: 'openLesson', index: i })}>
                <span class="text"><b>{card.title}</b><small>{card.summary}</small></span>
                {#if card.done}<span class="stars" aria-label="{card.stars} of 3 stars">{stars(card.stars)}</span>{/if}
                {#if i === next}<Btn text="Start" pad={16} />{:else}<span class="go">{card.done ? 'Play again' : ''}<Icon name="chevron" size={16} /></span>{/if}
              </button>
            </li>
          {/each}
        </ol>
      {:else}
        <p class="soon">This stage is still being written. The stages before it are ready to play now.</p>
      {/if}
    </div>
  </section>
</div>

<style>
  .course { height: 100%; display: flex; }
  aside { width: 320px; flex-shrink: 0; overflow-y: auto; padding: 40px 16px 32px; border-right: 1px solid var(--hairline); }
  header { display: flex; flex-direction: column; gap: 8px; padding: 0 12px 24px; }
  h1 { margin: 0; font: 400 36px/1.1 var(--serif); color: var(--ink); }
  header p { margin: 0; font-size: 14px; color: var(--muted); }
  header small { font-size: 12px; color: var(--muted); }
  ol { margin: 0; padding: 0; list-style: none; }
  .part { padding: 24px 12px 8px; font-size: 12px; font-weight: 500; color: var(--muted); }
  .stage { width: 100%; height: 40px; display: flex; align-items: center; gap: 12px; padding: 0 12px 0 8px; border: 1px solid transparent; border-radius: 8px; background: none; text-align: left; cursor: pointer; transition: background 140ms; }
  .stage:hover { background: var(--ivory); }
  .stage.open { background: var(--paper-deep); border-color: var(--hairline); }
  .node { width: 24px; height: 24px; flex-shrink: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--hairline); font-size: 11px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
  .node.s1 { border-color: var(--accent); color: var(--accent); }
  .node.s2 { border: 0; background: var(--good-soft); color: var(--good); }
  .name { flex: 1; min-width: 0; font-size: 14px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .stage small { font-size: 12px; color: var(--faint); font-variant-numeric: tabular-nums; }

  .unit { flex: 1; min-width: 0; overflow-y: auto; padding: 40px 40px 48px; }
  .column { max-width: 880px; margin: 0 auto; display: flex; flex-direction: column; }
  .banner { position: relative; height: 260px; display: grid; place-items: center; overflow: hidden; border-radius: 16px; background: var(--picture) center 30% / cover; }
  .emblem { font: 120px/1 Bravura; color: var(--picture-accent); padding-bottom: 40px; }
  /* A neutral tone shift so the title reads on any painting. */
  .scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 0.72), rgb(0 0 0 / 0) 60%); }
  .over { position: absolute; left: 32px; right: 32px; bottom: 28px; }
  .kicker { margin: 0 0 6px; font-size: 13px; font-weight: 500; color: var(--picture-accent); }
  h2 { margin: 0; font: 400 48px/1.05 var(--serif); color: var(--picture-ink); }
  .blurb { margin: 24px 0 0; font-size: 16px; line-height: 1.55; color: var(--ink); max-width: 680px; }
  .source { margin: 8px 0 0; font-size: 14px; color: var(--muted); }
  .progress { display: flex; align-items: center; gap: 12px; margin-top: 20px; font-size: 13px; color: var(--muted); }
  h3 { margin: 40px 0 12px; font-size: 13px; font-weight: 500; color: var(--muted); }
  .lessons li { position: relative; display: flex; gap: 16px; }
  /* The rail joining the lessons, like a staff line through the stage. */
  .lessons li::before { content: ''; position: absolute; left: 15px; top: 0; bottom: 0; width: 2px; background: var(--hairline); }
  .lessons li:first-child::before { top: 38px; }
  .lessons li:last-child::before { bottom: calc(100% - 38px); }
  .lessons li.done::before { background: var(--faint); }
  .dot { position: relative; z-index: 1; width: 32px; height: 32px; margin-top: 22px; flex-shrink: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--hairline); background: var(--paper); font-size: 13px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
  .done .dot { border: 0; background: var(--good-soft); color: var(--good); }
  .next .dot { border: 0; background: var(--accent); color: var(--on-accent); }
  .lesson { flex: 1; min-width: 0; min-height: 76px; margin: 2px 0; display: flex; align-items: center; gap: 16px; padding: 12px 16px; border: 1px solid transparent; border-radius: 12px; background: none; text-align: left; cursor: pointer; transition: background 140ms, border-color 140ms; }
  .lesson:hover { background: var(--ivory); }
  .next .lesson { border-color: var(--hairline); background: var(--ivory); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .text b { font-size: 16px; font-weight: 500; color: var(--ink); }
  .text small { font-size: 13px; color: var(--muted); }
  .stars { font-size: 15px; color: var(--accent); letter-spacing: 1px; }
  .go { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--muted); }
  .soon { margin: 32px 0 0; font-size: 16px; color: var(--muted); }
</style>
