<script lang="ts">
  import { fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { act, live, type View } from '../ipc';
  import Icon from '../widgets/Icon.svelte';
  import Chip from '../widgets/Chip.svelte';
  import Btn from '../widgets/Btn.svelte';
  import Staff from '../music/Staff.svelte';
  import KeyDiagram from '../music/KeyDiagram.svelte';
  import Hands from '../music/figures/Hands.svelte';
  import Posture from '../music/figures/Posture.svelte';
  import NoteValues from '../music/figures/NoteValues.svelte';
  import Dynamics from '../music/figures/Dynamics.svelte';
  import Pulse from '../music/figures/Pulse.svelte';
  import ListenArt from '../music/figures/ListenArt.svelte';
  import ChoiceBtn from './ChoiceBtn.svelte';
  import HandPanel from './HandPanel.svelte';
  let { view }: { view: View } = $props();

  let width = $state(1200);
  let height = $state(800);
  let coach = $state(true);
  const kinds = ['explain', 'quiz', 'play', 'rhythm', 'find'];
  const names = ['New idea', 'Question', 'Play', 'Rhythm', 'Find the keys'];
  // Explain, Quiz and Find with a picture: words on the left, the picture on the right.
  const split = $derived(view.kind !== 2 && view.kind !== 3 && !!view.figure && width > 980);
  const mainWidth = $derived(width - 96 - (view.kind === 2 && coach ? 344 : 0) - (split ? 400 : 0));
  const space = $derived(Math.max(4, Math.min(20, (mainWidth - 64) / Math.max(1, view.staffSpaces), (height - 400) / Math.max(1, view.staffRows))));
  const hint = $derived(
    view.canContinue ? 'or press Enter · ← for the previous step'
    : view.kind === 1 ? 'Pick an answer, or press its number'
    : view.kind === 3 ? 'Tap any key in time with the notes'
    : view.kind === 4 ? (view.showPiano ? 'Find them on the keyboard below' : 'Find them on your piano')
    : view.inTime ? 'Start, wait for the count-in, then play with the playhead' : 'Play the notes to go on · Space to listen first',
  );
  const enter = { duration: 300, easing: cubicOut };
</script>

<div class="lesson" bind:clientWidth={width} bind:clientHeight={height}>
  <header>
    <button class="back" aria-label="Leave lesson" onclick={() => act({ type: 'home' })}><Icon name="close" /></button>
    <div class="title"><b>{view.lessonTitle}</b>{#if view.lessonSource}<small>{view.lessonSource}</small>{/if}</div>
    <!-- Every step of the lesson, by kind, so the learner sees the shape of it. -->
    <ol class="steps" aria-label="Step {view.step + 1} of {view.stepCount}">
      {#each view.stepKinds as k, i}
        <li class:done={i < view.step} class:now={i === view.step} title={names[k]}><Icon name={kinds[k]} size={14} /></li>
      {/each}
    </ol>
    <span class="count">{view.step + 1} / {view.stepCount}</span>
  </header>

  {#key view.step}
    <div class="body" class:split in:fade={enter}>
      <div class="main">
        <div class="words">
          <p class="kind">{names[view.kind]}</p>
          <p class="text" style:max-width="{Math.min(680, mainWidth)}px">{view.body}</p>
        </div>
        {#if view.figure}
          <div class="figure">
            {#if view.figure === 'keys'}<KeyDiagram keys={view.diagramKeys} arcs={view.diagramArcs} whites={view.diagramWhites} rows={view.diagramRows} />
            {:else if view.figure === 'hands'}<Hands lit={view.handsLit} />
            {:else if view.figure === 'posture'}<Posture />
            {:else if view.figure === 'note-values'}<NoteValues />
            {:else if view.figure === 'dynamics'}<Dynamics />
            {:else if view.figure === 'pulse'}<Pulse />
            {:else if view.figure === 'listen'}<ListenArt />{/if}
          </div>
        {/if}
        {#if view.staff.length > 0}
          <!-- The score on its lit sheet: the one bright thing in a lesson. -->
          <div class="sheet">
            <Staff items={view.staff} spaces={view.staffSpaces} rows={view.staffRows} marks={view.marks} playhead={$live.playhead} {space} />
          </div>
        {/if}
        {#if view.kind === 2 || view.kind === 3}
          <div class="row">
            {#if view.kind === 2}
              <Chip text="At my pace" selected={!view.inTime} onclick={() => act({ type: 'setMode', mode: 0 })} />
              <Chip text="In time" selected={view.inTime} onclick={() => act({ type: 'setMode', mode: 1 })} />
              <span class="gap"></span>
            {/if}
            <span class="label">Tempo</span>
            {#each [60, 80, 100] as pct}<Chip text="{pct}%" selected={view.tempo === pct} onclick={() => act({ type: 'setTempo', percent: pct })} />{/each}
            {#if view.kind === 2}
              <span class="gap"></span>
              <button class="coach" class:on={coach} aria-pressed={coach} onclick={() => (coach = !coach)}><Icon name="coach" size={16} />Coach</button>
            {/if}
          </div>
        {/if}
        {#if view.kind === 1}
          <div class="row choices">
            {#each view.choices as choice, i}<ChoiceBtn {choice} index={i} onclick={() => act({ type: 'choose', index: i })} />{/each}
          </div>
        {/if}
      </div>
      {#if view.kind === 2 && coach}
        <!-- Scrolls when a step has many tips, so nothing is cut off. -->
        <div class="side"><HandPanel {view} /></div>
      {/if}
    </div>
  {/key}

  <p class="feedback" class:good={view.feedbackGood}>{view.feedback}</p>
  <!-- Action bar: helpers on the left, the way forward on the right. -->
  <footer>
    {#if view.step > 0}<Btn primary={false} text="Previous" onclick={() => act({ type: 'previous' })} />{/if}
    {#if view.kind >= 2}<Btn primary={false} text="Retry" onclick={() => act({ type: 'retry' })} />{/if}
    {#if view.kind === 2}<Btn primary={false} text="Listen" onclick={() => act({ type: 'listen' })} />{/if}
    <span class="hint">{hint}</span>
    <div class="go"><Btn text={view.action} enabled={view.canContinue} onclick={() => act({ type: 'next' })} /></div>
  </footer>
</div>

<style>
  .lesson { height: 100%; display: flex; flex-direction: column; padding: 24px 32px 0; }
  header { height: 32px; flex-shrink: 0; display: flex; align-items: center; }
  header { gap: 16px; }
  .back { width: 36px; height: 36px; flex-shrink: 0; display: grid; place-items: center; padding: 0; border: 1px solid var(--hairline); border-radius: 10px; background: none; color: var(--muted); cursor: pointer; transition: color 140ms, border-color 140ms; }
  .back:hover { color: var(--ink); border-color: var(--faint); }
  .title { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .title b, .title small { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title b { font-size: 15px; font-weight: 500; color: var(--ink); }
  .title small { font-size: 12px; color: var(--muted); }
  .steps { display: flex; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .steps li { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 8px; background: var(--paper-deep); color: var(--faint); transition: background 240ms, color 240ms; }
  .steps li.done { background: var(--raised); color: var(--muted); box-shadow: inset 0 0 0 1px var(--hairline); }
  .steps li.now { background: var(--accent); color: var(--on-accent); }
  .count { width: 48px; text-align: right; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .body { flex: 1; min-height: 0; display: flex; gap: 32px; padding-top: 16px; }
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 24px; }
  .words { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .kind { margin: 0; font-size: 13px; font-weight: 500; color: var(--accent); }
  .text { margin: 0; font-size: 20px; color: var(--ink); text-align: center; }
  .split .main { width: 100%; max-width: 1180px; margin: 0 auto; display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-auto-flow: row dense; align-content: center; column-gap: 56px; padding: 0 24px; }
  .split .words { grid-column: 1; grid-row: 1 / span 3; align-items: flex-start; }
  .split .text { font: 400 30px/1.25 var(--serif); text-align: left; }
  .split .figure, .split .sheet, .split .choices { grid-column: 2; justify-self: center; }
  .coach { height: 32px; display: flex; align-items: center; gap: 6px; padding: 0 12px; border: 1px solid var(--hairline); border-radius: 999px; background: none; font-size: 13px; color: var(--muted); cursor: pointer; }
  .coach.on { color: var(--ink); background: var(--paper-deep); }
  .figure { padding: 24px 32px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .sheet { padding: 24px 32px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--sheet); }
  .row { display: flex; align-items: center; gap: 8px; }
  .choices { gap: 12px; }
  .gap { width: 16px; }
  .label { font-size: 13px; color: var(--muted); }
  .side { width: 312px; flex-shrink: 0; overflow-y: auto; padding: 4px 0; }
  .feedback { height: 40px; flex-shrink: 0; margin: 0; display: grid; place-items: center; font-size: 16px; font-weight: 500; color: var(--bad); }
  .feedback.good { color: var(--good); }
  footer { height: 80px; flex-shrink: 0; display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--hairline); }
  .hint { flex: 1; text-align: right; font-size: 13px; color: var(--muted); }
  .go { margin-left: 8px; min-width: 176px; display: grid; }
</style>
