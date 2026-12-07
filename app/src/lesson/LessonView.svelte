<script lang="ts">
  import { fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { act, live, type View } from '../ipc';
  import KeyProgress from '../widgets/KeyProgress.svelte';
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
  const mainWidth = $derived(width - 96 - (view.kind === 2 ? 344 : 0));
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
    <button class="back" onclick={() => act({ type: 'home' })}>
      <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden="true"><path d="M 6 0 L 0 5.5 L 6 11" stroke="currentColor" stroke-width="1.5" /></svg>
      Leave lesson
    </button>
    <div class="title"><b>{view.lessonTitle}</b>{#if view.lessonSource}<small>{view.lessonSource}</small>{/if}</div>
    <span class="count">Step {view.step + 1} of {view.stepCount}</span>
  </header>
  <div class="progress">
    <KeyProgress count={view.stepCount} done={view.step} current={view.step} keyWidth={Math.min(28, (width - 64) / Math.max(1, view.stepCount))} height={18} />
  </div>

  {#key view.step}
    <div class="body" in:fade={enter}>
      <div class="main">
        <p class="text" style:max-width="{Math.min(680, mainWidth)}px">{view.body}</p>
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
          </div>
        {/if}
        {#if view.kind === 1}
          <div class="row choices">
            {#each view.choices as choice, i}<ChoiceBtn {choice} index={i} onclick={() => act({ type: 'choose', index: i })} />{/each}
          </div>
        {/if}
      </div>
      {#if view.kind === 2}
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
  .back { width: 120px; display: flex; align-items: center; gap: 8px; padding: 0; border: 0; background: none; font-size: 13px; color: var(--muted); cursor: pointer; }
  .back:hover { color: var(--ink); }
  .title { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .title b, .title small { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title b { font-size: 15px; font-weight: 500; color: var(--ink); }
  .title small { font-size: 12px; color: var(--muted); }
  .count { width: 120px; text-align: right; font-size: 13px; color: var(--muted); }
  .progress { display: flex; justify-content: center; margin-top: 16px; }
  .body { flex: 1; min-height: 0; display: flex; gap: 32px; padding-top: 16px; }
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 24px; }
  .text { margin: 0; font-size: 20px; color: var(--ink); text-align: center; }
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
