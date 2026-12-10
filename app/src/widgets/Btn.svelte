<script lang="ts">
  let { text, primary = true, enabled = true, pad = 20, onclick }: { text: string; primary?: boolean; enabled?: boolean; pad?: number; onclick?: () => void } = $props();
</script>

<button class:primary disabled={!enabled} style:padding="0 {pad}px" {onclick}>{text}</button>

<style>
  button {
    height: 44px; border-radius: 10px; border: 1px solid var(--hairline); background: var(--raised);
    font-size: 15px; font-weight: 500; color: var(--ink); cursor: pointer; white-space: nowrap;
    transition: background 140ms, border-color 140ms;
  }
  button:hover { background: var(--paper-deep); border-color: var(--faint); }
  .primary { border: 0; background: var(--ink); color: var(--on-ink); }
  .primary:hover { background: color-mix(in srgb, var(--ink), #000 6%); }
  .primary:active { background: color-mix(in srgb, var(--ink), #000 12%); }
  .primary:disabled { background: var(--paper-deep); color: var(--faint); cursor: default; }
</style>
