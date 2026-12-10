<script lang="ts">
  // The back link at the top of a sub-page.
  let { text, onclick }: { text: string; onclick?: () => void } = $props();
</script>

<button {onclick}>
  <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden="true"><path d="M 6 0 L 0 5.5 L 6 11" stroke="currentColor" stroke-width="1.5" /></svg>
  {text}
</button>

<style>
  button { height: 32px; align-self: flex-start; display: flex; align-items: center; gap: 8px; padding: 0; border: 0; background: none; font-size: 13px; color: var(--muted); cursor: pointer; }
  button:hover { color: var(--ink); }
</style>
