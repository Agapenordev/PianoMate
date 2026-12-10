<script lang="ts">
  import { view, act } from './ipc';
  import Sidebar from './shell/Sidebar.svelte';
  import Today from './shell/Today.svelte';
  import Course from './shell/Course.svelte';
  import Practice from './shell/Practice.svelte';
  import Library from './shell/Library.svelte';
  import Setup from './shell/Setup.svelte';
  import Onboarding from './shell/Onboarding.svelte';
  import LessonView from './lesson/LessonView.svelte';
  import Complete from './lesson/Complete.svelte';
  import Calibrate from './lesson/Calibrate.svelte';
  import Keyboard from './music/Keyboard.svelte';
  import NoteDrill from './drill/NoteDrill.svelte';
  import EarDrill from './drill/EarDrill.svelte';
  import { checkForUpdate } from './update';

  // Look for a new release once at launch, quietly (tests opt in).
  const w = window as any;
  if (!w.__TEST_VIEW || w.__CHECK_AT_START) checkForUpdate(true);

  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  let systemDark = $state(dark.matches);
  dark.addEventListener('change', (e) => (systemDark = e.matches));
  $effect(() => {
    const mode = $view?.theme ?? 0;
    document.documentElement.dataset.theme = mode === 2 || (mode === 0 && systemDark) ? 'dark' : 'light';
  });

  // Keys held on the computer keyboard, released if the window loses focus mid-note.
  const held = new Set<string>();
  let tabbing = false;

  function keydown(e: KeyboardEvent) {
    if (e.repeat) return e.preventDefault();
    // A button reached with Tab gets Enter and Space itself; after a mouse click they stay shortcuts.
    // (:focus-visible can't tell: the browser turns it on as soon as any key goes down.)
    if (e.key === 'Tab') tabbing = true;
    if ((e.key === 'Enter' || e.key === ' ') && tabbing && (e.target as HTMLElement).matches('button, a, input, [role=button]')) return;
    if (e.key === 'Enter') act({ type: 'next' });
    else if (e.key === 'Escape') act({ type: 'home' });
    else if (e.key === 'ArrowLeft' && $view?.screen === 1) act({ type: 'previous' });
    else if (e.key.toLowerCase() === 'r' && e.ctrlKey) act({ type: 'retry' });
    else if (e.key.length === 1) {
      held.add(e.key);
      act({ type: 'typed', text: e.key, down: true });
    } else return;
    e.preventDefault();
  }

  function keyup(e: KeyboardEvent) {
    if (e.key.length !== 1) return;
    held.delete(e.key);
    act({ type: 'typed', text: e.key, down: false });
  }

  function blur() {
    for (const text of held) act({ type: 'typed', text, down: false });
    held.clear();
  }
</script>

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={blur} onpointerdown={() => (tabbing = false)} />

{#if $view}
  {@const v = $view}
  <div class="app">
  <main data-screen={v.screen}>
    {#if v.screen === 0}
      <Sidebar view={v} />
      <div class="content">
        {#if v.page === 0}<Today view={v} />
        {:else if v.page === 1 || v.page === 4}<Course view={v} />
        {:else if v.page === 2}<Library view={v} />
        {:else if v.page === 3}<Setup view={v} />
        {:else if v.page === 5}<Practice view={v} />{/if}
      </div>
    {:else if v.screen === 4}
      <div class="content"><Onboarding view={v} /></div>
    {:else}
      <div class="content">
        {#if v.screen === 1}<LessonView view={v} />
        {:else if v.screen === 2}<Complete view={v} />
        {:else if v.screen === 3}<Calibrate view={v} />
        {:else if v.screen === 5}<NoteDrill view={v} />
        {:else if v.screen === 6}<EarDrill view={v} />{/if}
      </div>
    {/if}
  </main>
  <!-- In lessons the keyboard sits under the music, as in every method book; elsewhere it is a setting. -->
  {#if v.showPiano || (v.screen === 1 && (v.kind === 2 || v.kind === 4))}<Keyboard keys={v.keys} showKbd={v.showKbd} />{/if}
  </div>
{/if}

<style>
  .app { height: 100%; display: flex; flex-direction: column; }
  main { flex: 1; min-height: 0; display: flex; }
  .content { flex: 1; min-width: 0; height: 100%; }
</style>
