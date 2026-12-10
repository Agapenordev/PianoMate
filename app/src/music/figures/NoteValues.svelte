<script lang="ts">
  // One whole note = two halves = four quarters = eight eighths, laid out on one time line.
  const rows = [
    { glyph: '\u{E1D2}', count: 1, beats: '4 beats', name: 'whole', base: 0.6 },
    { glyph: '\u{E1D3}', count: 2, beats: '2 beats', name: 'half', base: 0.86 },
    { glyph: '\u{E1D5}', count: 4, beats: '1 beat', name: 'quarter', base: 0.86 },
    { glyph: '\u{E1D7}', count: 8, beats: '½ beat', name: 'eighth', base: 0.86 },
  ];
</script>

<div class="values">
  {#each rows as row}
    <div class="row">
      <div class="name"><b>{row.name}</b><span>{row.beats}</span></div>
      <div class="line">
        {#each { length: row.count } as _, i}
          <div class="cell" class:alt={i % 2 === 1}>
            <svg width="40" height="50" aria-hidden="true"><text x="0" y={50 * row.base}>{row.glyph}</text></svg>
          </div>
        {/each}
      </div>
    </div>
  {/each}
</div>

<style>
  .values { width: 600px; display: flex; flex-direction: column; gap: 6px; }
  .row { height: 56px; display: flex; gap: 12px; }
  .name { width: 86px; display: flex; flex-direction: column; justify-content: center; }
  b { font-size: 16px; font-weight: 500; color: var(--ink); }
  .name span { font-size: 12px; font-weight: 600; color: var(--accent); }
  .line { flex: 1; display: flex; gap: 4px; padding: 3px 2px; }
  .cell { flex: 1; border-radius: 6px; background: var(--paper-deep); overflow: hidden; }
  .cell.alt { background: var(--accent-soft); }
  svg { display: block; }
  text { font-family: Bravura; font-size: 34px; fill: var(--ink); }
</style>
