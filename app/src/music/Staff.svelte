<script lang="ts">
  import type { StaffItem } from '../ipc';
  // Music from the Rust layout: positions in staff spaces, drawn at `space` px per space.
  let { items, spaces, rows, marks, playhead = -1, space = 16 }: { items: StaffItem[]; spaces: number; rows: number; marks: number[]; playhead?: number; space?: number } = $props();
  const inks = ['var(--sheet-ink)', 'var(--sheet-good)', 'var(--sheet-bad)', 'var(--sheet-now)'];
  const ink = (it: StaffItem) => inks[it.note < 0 || it.note >= marks.length ? 0 : marks[it.note]] ?? inks[0];
  const brace = 'M 9.5 0 C 3 6 8 30 3.5 46 C 2.6 49 0.6 50 0.2 50 C 0.6 50 2.6 51 3.5 54 C 8 70 3 94 9.5 100 C 5.5 93 10 70 5.6 54 C 4.9 51.5 3.4 50.4 2.6 50 C 3.4 49.6 4.9 48.5 5.6 46 C 10 30 5.5 7 9.5 0 Z';
</script>

<svg width={spaces * space} height={rows * space} viewBox="0 0 {spaces} {rows}" role="img" aria-label="Music">
  {#each items as it}
    {#if it.kind === 0}
      <rect x={it.x} y={it.y} width={it.w} height={Math.max(1 / space, it.h)} fill={ink(it)} />
    {:else if it.kind === 1}
      <!-- SVG text sits on its baseline at y, which is where the layout puts it. -->
      <text x={it.x} y={it.y} font-family="Bravura" font-size="4" fill={ink(it)}>{it.glyph}</text>
    {:else if it.kind === 2}
      <text x={it.x} y={it.y} font-size={it.size} font-weight="600" text-anchor="middle" dominant-baseline="central" fill={ink(it)}>{it.glyph}</text>
    {:else}
      <svg x={it.x} y={it.y} width="1.5" height={it.h} viewBox="0 0 10 100" preserveAspectRatio="none"><path d={brace} fill="var(--sheet-ink)" /></svg>
    {/if}
  {/each}
  {#if playhead >= 0}
    <rect data-playhead x={playhead - 1 / space} y="3.5" width={2 / space} height={rows - 7} fill="var(--sheet-now)" opacity="0.8" />
  {/if}
</svg>

<style>
  svg { display: block; overflow: visible; }
  text { transition: fill 180ms; }
</style>
