<script lang="ts">
  // One of a row of mutually exclusive options.
  let { text, selected = false, onclick }: { text: string; selected?: boolean; onclick?: () => void } = $props();
</script>

<button class:selected aria-pressed={selected} {onclick}>{text}</button>

<style>
  button { height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--hairline); background: transparent; font-size: 13px; font-weight: 500; color: var(--muted); cursor: pointer; white-space: nowrap; transition: background 140ms, border-color 140ms; }
  button:hover { background: var(--paper-deep); border-color: var(--faint); }
  .selected, .selected:hover { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); }
</style>
