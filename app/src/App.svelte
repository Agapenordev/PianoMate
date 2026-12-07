<script lang="ts">
  import { view, act } from './ipc';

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
  <main data-screen={$view.screen}>
    <p>Screen {$view.screen}</p>
  </main>
{/if}
