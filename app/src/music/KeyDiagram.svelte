<script lang="ts">
  import type { DiagramKey, DiagramArc } from '../ipc';
  let { keys, arcs = [], whites, rows = 0, fitWidth = 620, maxKeyHeight = 400 }: { keys: DiagramKey[]; arcs?: DiagramArc[]; whites: number; rows?: number; fitWidth?: number; maxKeyHeight?: number } = $props();
  const ww = $derived(Math.min(54, fitWidth / Math.max(1, whites)));
  const arcH = 30;
  const top = $derived(rows * arcH + (rows > 0 ? 10 : 0));
  const keyH = $derived(Math.min(4.2 * ww, maxKeyHeight));
  const whiteFill = (k: DiagramKey) => (k.found ? 'var(--found)' : !k.marked ? 'var(--key-white)' : k.hand === 2 ? 'var(--lh)' : 'var(--rh)');
  const blackFill = (k: DiagramKey) => (k.found ? 'var(--found-deep)' : !k.marked ? 'var(--key-black)' : k.hand === 2 ? 'var(--lh-deep)' : 'var(--rh-deep)');
</script>

<svg width={whites * ww} height={top + keyH + 26} aria-hidden="true">
  {#each arcs as a}
    {@const lift = (a.row + 1) * arcH - 6}
    {@const left = Math.min(a.x1, a.x2) * ww}
    {@const span = Math.max(1, Math.abs(a.x2 - a.x1) * ww)}
    <g transform="translate({left} {top - lift})">
      <path d="M 0 {lift} C 0 {lift * 0.15} {span} {lift * 0.15} {span} {lift}" fill="none" stroke="var(--accent)" stroke-width="2" />
      <circle cx={a.x2 > a.x1 ? span : 0} cy={lift} r="4" fill="var(--accent)" />
      <text x={span / 2} y="8" text-anchor="middle" class="arc">{a.label}</text>
    </g>
  {/each}
  <!-- White keys, then black keys on top. -->
  {#each keys.filter((k) => !k.black) as k}
    <g transform="translate({k.x * ww + 1} {top})">
      <rect width={ww - 2} height={keyH} rx="5" fill={whiteFill(k)} stroke="var(--key-edge)" />
      {#if k.middle}<text x={(ww - 2) / 2} y={keyH + 18} text-anchor="middle" class="middle">▲ Middle C</text>{/if}
      {#if k.label}<text x={(ww - 2) / 2} y={keyH - 12} text-anchor="middle" class="label" font-size={Math.min(15, ww * 0.5)}>{k.label}</text>{/if}
    </g>
  {/each}
  {#each keys.filter((k) => k.black) as k}
    <g transform="translate({k.x * ww - ww * 0.31} {top})">
      <rect width={ww * 0.62} height={keyH * 0.6} rx="3" fill={blackFill(k)} />
      {#if k.label}<text x={ww * 0.31} y={keyH * 0.6 - 8} text-anchor="middle" class="label black" font-size={Math.min(12, ww * 0.42)}>{k.label}</text>{/if}
    </g>
  {/each}
</svg>

<style>
  svg { display: block; overflow: visible; }
  rect { transition: fill 200ms; }
  text { font-weight: 600; }
  .arc { font-size: 12px; fill: var(--accent); }
  .middle { font-size: 11px; fill: var(--accent); }
  .label { fill: var(--key-text); }
  .label.black { fill: var(--picture-ink); }
</style>
