<script lang="ts">
  import { view, act } from './ipc';
  import Sidebar from './shell/Sidebar.svelte';
  import Today from './shell/Today.svelte';
  import Road from './shell/Road.svelte';
  import StagePage from './shell/StagePage.svelte';
  import Practice from './shell/Practice.svelte';
  import Library from './shell/Library.svelte';
  import Setup from './shell/Setup.svelte';
  import Onboarding from './shell/Onboarding.svelte';

  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  let systemDark = $state(dark.matches);
  dark.addEventListener('change', (e) => (systemDark = e.matches));
  $effect(() => {
    const mode = $view?.theme ?? 0;
    document.documentElement.dataset.theme = mode === 2 || (mode === 0 && systemDark) ? 'dark' : 'light';
  });

  // Keys held on the computer keyboard, released if the window loses focus mid-note.
  const held = new Set<string>();

  function keydown(e: KeyboardEvent) {
    if (e.repeat) return e.preventDefault();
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

<svelte:window onkeydown={keydown} onkeyup={keyup} onblur={blur} />

{#if $view}
  {@const v = $view}
  <main data-screen={v.screen}>
    {#if v.screen === 0}
      <Sidebar view={v} />
      <div class="content">
        {#if v.page === 0}<Today view={v} />
        {:else if v.page === 1}<Road view={v} />
        {:else if v.page === 2}<Library view={v} />
        {:else if v.page === 3}<Setup view={v} />
        {:else if v.page === 4}<StagePage view={v} />
        {:else if v.page === 5}<Practice view={v} />{/if}
      </div>
    {:else if v.screen === 4}
      <div class="content"><Onboarding view={v} /></div>
    {:else}
      <p>Screen {v.screen}</p>
    {/if}
  </main>
{/if}

<style>
  main { height: 100%; display: flex; }
  .content { flex: 1; min-width: 0; height: 100%; }
</style>
