<script lang="ts">
  // Progress drawn as a strip of piano keys: finished keys are ivory, the current one is lit.
  // Black keys sit between white ones in the real 2 + 3 pattern, so it always reads as a keyboard.
  let { count, done, current = -1, keyWidth = 0, height = 14 }: { count: number; done: number; current?: number; keyWidth?: number; height?: number } = $props();
  let measured = $state(0);
  const kw = $derived(keyWidth > 0 ? keyWidth : measured / Math.max(1, count));
  const gap = $derived(kw >= 8 ? 2 : 1);
</script>

<div class="strip" role="progressbar" aria-valuenow={done} aria-valuemax={count} aria-valuetext="{done} of {count}"
  bind:clientWidth={measured} style:height="{height}px" style:width={keyWidth > 0 ? `${count * keyWidth}px` : '100%'}>
  {#each { length: count } as _, i}
    <div class="key" class:now={i === current} class:done={i < done && i !== current}
      style:left="{i * kw}px" style:width="{kw - gap}px" style:border-radius="0 0 {Math.min(3, (kw - gap) / 3)}px {Math.min(3, (kw - gap) / 3)}px"></div>
  {/each}
  {#if kw >= 12}
    <!-- In each octave of seven white keys, black keys follow keys 1, 2, 4, 5 and 6. -->
    {#each { length: Math.max(0, count - 1) } as _, i}
      {#if i % 7 !== 2 && i % 7 !== 6}
        <div class="black" style:height="{height * 0.55}px" style:left="{(i + 1) * kw - gap / 2 - kw * 0.225}px" style:width="{kw * 0.45}px"></div>
      {/if}
    {/each}
  {/if}
</div>

<style>
  .strip { position: relative; flex-shrink: 0; }
  .key { position: absolute; top: 0; height: 100%; background: var(--paper-deep); transition: background 240ms; }
  .key.done { background: var(--ink); }
  .key.now { background: var(--accent); }
  .black { position: absolute; top: 0; border-radius: 0 0 2px 2px; background: var(--night); }
</style>
