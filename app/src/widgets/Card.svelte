<script lang="ts">
  import type { Snippet } from 'svelte';
  // A card surface. With `onclick` it is a button that lights up under the pointer.
  let { onclick, label, children, style = '' }: { onclick?: () => void; label?: string; children: Snippet; style?: string } = $props();
</script>

{#if onclick}
  <button class="card hover" {onclick} aria-label={label} {style}>{@render children()}</button>
{:else}
  <div class="card" {style}>{@render children()}</div>
{/if}

<style>
  .card { display: block; width: 100%; text-align: left; padding: 0; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); transition: background 140ms, border-color 140ms; }
  .hover { cursor: pointer; }
  .hover:hover { background: var(--raised); border-color: var(--faint); }
</style>
