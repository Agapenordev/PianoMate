<script lang="ts">
  import { act, type KeyState } from '../ipc';
  // The full 88-key piano along the bottom of the window.
  let { keys, showKbd }: { keys: KeyState[]; showKbd: boolean } = $props();
  let width = $state(0);
  const ww = $derived(width / 52);
  const felt = 5;

  function fill(k: KeyState) {
    const hit = k.state === 2 || k.found;
    if (k.black) return hit ? 'var(--found-deep)' : k.state === 3 ? 'var(--wrong-key-deep)' : k.state === 1 ? 'var(--rh-deep)' : k.hint ? 'color-mix(in srgb, var(--rh-deep), #000 30%)' : 'var(--key-black)';
    return hit ? 'var(--found)' : k.state === 3 ? 'var(--wrong-key)' : k.state === 1 ? 'var(--rh)' : k.hint ? 'color-mix(in srgb, var(--rh), #fff 25%)' : 'var(--key-white)';
  }

  // Pointer down plays the key; it is released on up or when the pointer leaves it.
  const down = (k: KeyState) => (e: PointerEvent) => {
    (e.currentTarget as HTMLElement).dataset.down = '1';
    act({ type: 'note', note: k.note, down: true });
  };
  const up = (k: KeyState) => (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    if (el.dataset.down !== '1') return;
    delete el.dataset.down;
    act({ type: 'note', note: k.note, down: false });
  };
</script>

<div class="keyboard" bind:clientWidth={width}>
  <div class="felt"></div>
  {#each [false, true] as black}
    {#each keys.filter((k) => k.black === black) as k (k.note)}
      <button
        class="key" class:black aria-label="Key {k.note}" tabindex="-1" data-note={k.note}
        style:left="{black ? k.x * ww - ww * 0.31 : k.x * ww + 0.5}px"
        style:width="{black ? ww * 0.62 : ww - 1}px"
        style:background={fill(k)}
        onpointerdown={down(k)} onpointerup={up(k)} onpointerleave={up(k)}
      >
        {#if k.region}<i class="region"></i>{/if}
        {#if k.hint}<i class="hint" style:bottom="{black ? 34 - 9 : 62 - 9}px"></i>{/if}
        {#if showKbd && k.kbd}<span class="kbd">{k.kbd}</span>{/if}
        {#if k.label}<span class="label" class:c4={k.note === 60}>{k.label}</span>{/if}
      </button>
    {/each}
  {/each}
</div>

<style>
  .keyboard { position: relative; height: 150px; flex-shrink: 0; background: var(--key-black); overflow: hidden; }
  .felt { position: absolute; inset: 0 0 auto; height: 5px; background: var(--felt); z-index: 2; }
  .key { position: absolute; top: 5px; bottom: 3px; padding: 0; border: 0; border-radius: 0 0 5px 5px; cursor: pointer; transition: background 90ms; touch-action: none; }
  .key.black { bottom: auto; height: calc((100% - 5px) * 0.62); border-radius: 0 0 3px 3px; z-index: 1; }
  .region { position: absolute; inset: 0 0 auto; height: 10px; background: var(--picture-accent); }
  .hint { position: absolute; left: 50%; width: 9px; height: 9px; transform: translateX(-50%); border-radius: 50%; background: var(--rh-deep); }
  .black .hint { background: var(--rh); }
  span { position: absolute; left: 0; right: 0; text-align: center; font-weight: 600; }
  .kbd { bottom: 26px; font-size: 11px; color: var(--key-text); }
  .black .kbd { bottom: 6px; color: var(--picture-muted); }
  .label { bottom: 6px; font-size: 9px; font-weight: 400; color: var(--faint); }
  .label.c4 { font-weight: 600; color: var(--rh-deep); }
</style>
