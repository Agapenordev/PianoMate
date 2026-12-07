<script lang="ts">
  let { lit }: { lit: boolean[] } = $props();
  const shape = {
    left: 'M 90.0 84 C 90.0 70 76.0 64 60.0 64 C 40.0 64 22.0 70 20.0 84 L 22.0 124 C 24.0 142 80.0 142 84.0 124 Z M 79.1 91.1 L 103.1 57.1 A 8.5 8.5 0 0 1 116.9 66.9 L 92.9 100.9 Z M 70.5 71.2 L 76.5 15.2 A 7.5 7.5 0 0 1 91.5 16.8 L 85.5 72.8 Z M 52.2 70.0 L 52.2 6.0 A 7.8 7.8 0 0 1 67.8 6.0 L 67.8 70.0 Z M 35.5 72.8 L 29.5 14.8 A 7.5 7.5 0 0 1 44.5 13.2 L 50.5 71.2 Z M 21.8 82.0 L 7.8 38.0 A 6.5 6.5 0 0 1 20.2 34.0 L 34.2 78.0 Z',
    right: 'M 30 84 C 30 70 44 64 60 64 C 80 64 98 70 100 84 L 98 124 C 96 142 40 142 36 124 Z M 40.9 91.1 L 16.9 57.1 A 8.5 8.5 0 0 0 3.1 66.9 L 27.1 100.9 Z M 49.5 71.2 L 43.5 15.2 A 7.5 7.5 0 0 0 28.5 16.8 L 34.5 72.8 Z M 67.8 70.0 L 67.8 6.0 A 7.8 7.8 0 0 0 52.2 6.0 L 52.2 70.0 Z M 84.5 72.8 L 90.5 14.8 A 7.5 7.5 0 0 0 75.5 13.2 L 69.5 71.2 Z M 98.2 82.0 L 112.2 38.0 A 6.5 6.5 0 0 0 99.8 34.0 L 85.8 78.0 Z',
  };
  // Finger number badges at the fingertips (right hand; mirrored for the left).
  const tips = [{ x: 10, y: 62 }, { x: 36, y: 16 }, { x: 60, y: 6 }, { x: 83, y: 14 }, { x: 106, y: 36 }];
  const u = 2.1; // px per viewbox unit
</script>

<div class="hands">
  {#each [true, false] as left}
    <svg width={120 * u} height={150 * u} viewBox="0 0 120 150" aria-label={left ? 'Left hand' : 'Right hand'}>
      <path d={left ? shape.left : shape.right} fill="var(--ink)" stroke="var(--ink)" stroke-width={3 / u} />
      <path d={left ? shape.left : shape.right} fill="var(--paper-deep)" />
      {#each tips as tip, i}
        <g transform="translate({left ? 120 - tip.x : tip.x} {tip.y + 14})">
          <circle r={13 / u} class:on={lit[i]} />
          <text text-anchor="middle" dominant-baseline="central" font-size={14 / u} class:on={lit[i]}>{i + 1}</text>
        </g>
      {/each}
      <text x="60" y={150 - 18 / u} text-anchor="middle" font-size={12 / u} class="name">{left ? 'Left hand' : 'Right hand'}</text>
    </svg>
  {/each}
</div>

<style>
  .hands { display: flex; justify-content: center; gap: 40px; }
  circle { fill: var(--ink); transition: fill 200ms; }
  circle.on { fill: var(--accent); }
  text { font-weight: 600; fill: var(--on-ink); }
  text.on { fill: var(--on-accent); }
  .name { font-weight: 400; fill: var(--muted); dominant-baseline: hanging; }
</style>
