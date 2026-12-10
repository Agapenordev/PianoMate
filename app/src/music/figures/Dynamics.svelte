<script lang="ts">
  // Soft, medium and loud: the dynamic marks with a picture of the sound.
  const marks = [
    { glyph: '\u{E520}', name: 'piano · soft' },
    { glyph: '\u{E52D}', name: 'mezzo forte · medium' },
    { glyph: '\u{E522}', name: 'forte · loud' },
  ];
  const colors = ['var(--faint)', 'var(--muted)', 'var(--accent)'];
</script>

<div class="dynamics">
  {#each marks as d, i}
    <div class="mark">
      <svg width="120" height="72" aria-hidden="true"><text x="0" y="54">{d.glyph}</text></svg>
      <div class="bars">
        {#each { length: 6 } as _, b}<i style:height="{(8 + 9 * ((b * 5) % 7)) * (i + 1) * 0.36 + 6}px" style:background={colors[i]}></i>{/each}
      </div>
      <span>{d.name}</span>
    </div>
  {/each}
</div>

<style>
  .dynamics { display: flex; justify-content: center; gap: 56px; }
  .mark { display: flex; flex-direction: column; gap: 10px; }
  svg { display: block; overflow: visible; }
  text { font-family: Bravura; font-size: 64px; fill: var(--ink); }
  .bars { height: 70px; display: flex; justify-content: center; align-items: flex-end; gap: 4px; }
  i { width: 8px; border-radius: 3px; }
  span { font-size: 12px; color: var(--muted); text-align: center; }
</style>
