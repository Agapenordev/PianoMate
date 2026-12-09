<script lang="ts">
  import { act, type View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import SectionHead from '../widgets/SectionHead.svelte';
  import Chip from '../widgets/Chip.svelte';
  import Toggle from '../widgets/Toggle.svelte';
  import Btn from '../widgets/Btn.svelte';
  import Picture from '../widgets/Picture.svelte';
  import LessonRow from './LessonRow.svelte';
  import { update, version, checkForUpdate, installUpdate } from '../update';
  let { view }: { view: View } = $props();
  const themes = [{ text: 'System', mode: 0 }, { text: 'Dark', mode: 2 }, { text: 'Light', mode: 1 }];
</script>

{#snippet row(title: string, detail: string)}
  <div class="text"><b>{title}</b><p>{detail}</p></div>
{/snippet}

<Page>
  <PageTitle title="Settings" />
  <SectionHead title="Appearance" />
  <div class="setting">
    {@render row('Theme', 'A dark stage or a light room. System follows your desktop.')}
    <div class="chips">{#each themes as t}<Chip text={t.text} selected={view.theme === t.mode} onclick={() => act({ type: 'setTheme', mode: t.mode })} />{/each}</div>
  </div>
  <div class="setting">
    {@render row('Show the on-screen keyboard', 'The keyboard strip along the bottom: it lights the keys to play and shades where a diagram is. Handy without a MIDI keyboard; hide it to give the music more room.')}
    <Toggle on={view.showPiano} label="Show the on-screen keyboard" ontoggle={() => act({ type: 'togglePiano' })} />
  </div>
  <div class="setting">
    {@render row('Letter names in noteheads', 'A reading aid for your first weeks. Turn it off once you read fluently.')}
    <Toggle on={view.names} label="Letter names in noteheads" ontoggle={() => act({ type: 'toggleNames' })} />
  </div>

  <div class="gap"></div>
  <SectionHead title="Timing" />
  <div class="pad"><LessonRow card={view.calibration} onclick={() => act({ type: 'calibrate' })} /></div>

  <div class="gap big"></div>
  <SectionHead title="Goal" />
  <div class="goal">
    <div class="pic"><Picture source={view.goal.image} /></div>
    <div class="text"><b>{view.goal.title}</b><p>Changing your goal keeps every lesson you have finished.</p></div>
    <Btn primary={false} text="Change goal" onclick={() => act({ type: 'changeGoal' })} />
  </div>

  <div class="gap big"></div>
  <SectionHead title="Devices" />
  <div class="setting">
    {@render row('Keyboard', view.midiConnected ? `Connected: ${view.device}. Plugging in or out is picked up within two seconds.` : view.device)}
    <i class="dot" class:on={view.midiConnected}></i>
  </div>
  <div class="setting">
    {@render row("PianoMate's piano sound for your keyboard", 'Leave off if your keyboard has its own speakers, so notes are not doubled. Turn on for a silent MIDI controller. Listen and the metronome always sound.')}
    <Toggle on={view.echoMidi} label="PianoMate's piano sound for your keyboard" ontoggle={() => act({ type: 'toggleEcho' })} />
  </div>
  <p class="sound">Sound: {view.audioInfo}</p>

  <div class="gap big"></div>
  <SectionHead title="Updates" />
  <div class="setting">
    <div class="text">
      <b>PianoMate {$version}</b>
      {#if $update.kind === 'available'}
        <p class="new">Version {$update.version} is ready</p>
        {#if $update.notes}<p>{$update.notes}</p>{/if}
      {:else if $update.kind === 'checking'}<p>Looking for a new version</p>
      {:else if $update.kind === 'latest'}<p>You have the latest version</p>
      {:else if $update.kind === 'installing'}<p>Downloading and installing · {$update.percent}%. PianoMate restarts when it is done.</p>
      {:else if $update.kind === 'error'}<p class="bad">Could not update: {$update.message}</p>
      {:else}<p>New lessons and fixes arrive as updates from GitHub.</p>{/if}
    </div>
    {#if $update.kind === 'available'}<Btn text="Install and restart" onclick={installUpdate} />
    {:else}<Btn primary={false} text="Check for updates" enabled={$update.kind !== 'checking' && $update.kind !== 'installing'} onclick={() => checkForUpdate()} />{/if}
  </div>
</Page>

<style>
  .setting { display: flex; align-items: center; gap: 24px; padding: 16px 0; }
  .text { flex: 1; display: flex; flex-direction: column; gap: 4px; }
  b { font-size: 15px; font-weight: 500; color: var(--ink); }
  p { margin: 0; font-size: 13px; color: var(--muted); }
  .chips { display: flex; gap: 8px; }
  .gap { height: 24px; }
  .gap.big { height: 32px; }
  .pad { padding-top: 8px; }
  .goal { display: flex; align-items: center; gap: 20px; padding-top: 16px; }
  .goal b { font-size: 16px; }
  .pic { width: 120px; height: 76px; flex-shrink: 0; }
  .dot { width: 8px; height: 8px; border-radius: 4px; background: var(--faint); }
  .dot.on { background: var(--good); }
  .sound { font-size: 13px; }
  .new { color: var(--accent); font-weight: 500; }
  .bad { color: var(--bad); }
</style>
