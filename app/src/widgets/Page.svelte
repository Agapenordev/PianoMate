<script lang="ts">
  import type { Snippet } from 'svelte';
  // A page inside the shell: scrolls vertically, content in a centred column.
  let { column = 960, children }: { column?: number; children: Snippet } = $props();
</script>

<div class="page"><div class="column" style:max-width="{column}px">{@render children()}</div></div>

<style>
  .page { height: 100%; overflow-y: auto; padding: 48px 40px 48px; }
  .column { margin: 0 auto; display: flex; flex-direction: column; }
</style>
