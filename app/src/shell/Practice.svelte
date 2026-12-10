<script lang="ts">
  import { act, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import Btn from '../widgets/Btn.svelte';
  import Chip from '../widgets/Chip.svelte';
  import DrillCard from './DrillCard.svelte';
  let { view }: { view: View } = $props();
</script>

<Page>
  <PageTitle title="Practice" subtitle="Short daily drills. Note reading brings back the notes you miss or hesitate on until they are automatic; ear training teaches you to hear what you play." />
  <div class="list">
    <DrillCard title="Note reading" blurb="A note appears on the staff: play it. Twenty notes a round." art={view.readingArt}
      levels={view.readingLevels} level={view.readingLevel} stats={view.readingStats}
      pick={(index) => act({ type: 'pickReadingLevel', index })} begin={() => act({ type: 'startReading' })} />
    {#if view.weakNotes.length > 0}
      <div class="weak">
        <h3>Notes to work on</h3>
        <div class="notes">{#each view.weakNotes as note}<div><b>{note.value}</b><span>{note.label}</span></div>{/each}</div>
      </div>
    {/if}
    <DrillCard title="Ear training" blurb="Hear two notes and name the interval between them. Ten intervals a round." art={view.earArt}
      levels={view.earLevels} level={view.earLevel} stats={view.earStats}
      pick={(index) => act({ type: 'pickEarLevel', index })} begin={() => act({ type: 'startEar' })} />
    <DrillCard title="Sight-reading" blurb="Three new passages every round, never the same twice. Read ahead and keep going." art={view.sightArt}
      levels={view.sightLevels} level={view.sightLevel} stats={view.sightStats}
      pick={(index) => act({ type: 'pickSightLevel', index })} begin={() => act({ type: 'startSight' })} />
    <DrillCard title="Rhythm reading" blurb="Four new two-bar rhythms to tap in time with the metronome." art={view.rhythmArt}
      levels={view.rhythmLevels} level={view.rhythmLevel} stats={view.rhythmStats}
      pick={(index) => act({ type: 'pickRhythmLevel', index })} begin={() => act({ type: 'startRhythmReading' })} />
    <DrillCard title="Chord finding" blurb="A chord is named, you play it. The arranger's most-used skill, trained until it is instant." art={view.chordArt}
      levels={view.chordLevels} level={view.chordLevel} stats={view.chordStats}
      pick={(index) => act({ type: 'pickChordLevel', index })} begin={() => act({ type: 'startChords' })} />
    <section class="metronome">
      <div><h2>Metronome</h2><p>A steady click for practising anything. The first beat of each bar is higher.</p></div>
      <div class="controls">
        <Btn primary={false} pad={16} text="−5" onclick={() => act({ type: 'metronomeBpmBy', delta: -5 })} />
        <div class="bpm"><b>{view.metronomeBpm}</b><span>beats per minute</span></div>
        <Btn primary={false} pad={16} text="+5" onclick={() => act({ type: 'metronomeBpmBy', delta: 5 })} />
        <div class="beats">
          {#each [2, 3, 4, 6] as n}<Chip text="{n}/4" selected={view.metronomeBeats === n} onclick={() => act({ type: 'metronomeBeatsSet', beats: n })} />{/each}
        </div>
        <div class="grow"></div>
        <Btn primary={view.metronomeOn} text={view.metronomeOn ? 'Stop' : 'Start'} onclick={() => act({ type: 'metronomeToggle' })} />
      </div>
    </section>
  </div>
</Page>

<style>
  .list { display: flex; flex-direction: column; gap: 16px; }
  .weak { display: flex; flex-direction: column; gap: 8px; }
  h3 { margin: 0; font-size: 13px; font-weight: 500; color: var(--ink); }
  .notes { display: flex; flex-wrap: wrap; gap: 8px; }
  .notes div { width: 116px; height: 56px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 2px; border: 1px solid var(--hairline); border-radius: 10px; background: var(--ivory); }
  .notes b { font-size: 18px; font-weight: 500; color: var(--ink); line-height: 1.2; }
  .notes span { font-size: 11px; color: var(--muted); }
  .metronome { display: flex; flex-direction: column; gap: 20px; padding: 24px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  h2, p { margin: 0; }
  h2 { font-size: 18px; font-weight: 600; color: var(--ink); margin-bottom: 4px; }
  p { font-size: 14px; color: var(--muted); }
  .controls { display: flex; align-items: center; gap: 12px; }
  .bpm { min-width: 112px; display: flex; flex-direction: column; align-items: center; }
  .bpm b { font-size: 28px; font-weight: 500; color: var(--ink); line-height: 1.2; }
  .bpm span { font-size: 11px; color: var(--muted); }
  .beats { display: flex; gap: 12px; margin-left: 12px; }
  .grow { flex: 1; }
</style>
