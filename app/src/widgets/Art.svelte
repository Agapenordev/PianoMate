<script lang="ts">
  import Picture from './Picture.svelte';
  // A stage's picture; without a painting, its music symbol engraved on a plain tile.
  let { source, emblem = '', lit = false, radius = 10 }: { source: string; emblem?: string; lit?: boolean; radius?: number } = $props();
</script>

<div class="art" style:border-radius="{radius}px">
  {#if emblem}
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <text x="50" y="70" text-anchor="middle" font-size="56" class:lit>{emblem}</text>
    </svg>
  {:else}
    <Picture {source} radius={0} />
  {/if}
</div>

<style>
  .art { overflow: hidden; background: var(--paper-deep); width: 100%; height: 100%; }
  svg { width: 100%; height: 100%; display: block; }
  text { font-family: Bravura; fill: var(--ink); }
  text.lit { fill: var(--accent); }
</style>
