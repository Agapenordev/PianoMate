<script lang="ts">
  let { on, label, ontoggle }: { on: boolean; label: string; ontoggle?: () => void } = $props();
</script>

<button role="switch" aria-checked={on} aria-label={label} class:on onclick={ontoggle}><span></span></button>

<style>
  button { position: relative; width: 40px; height: 24px; flex-shrink: 0; padding: 0; border-radius: 12px; border: 1px solid var(--hairline); background: var(--paper-deep); cursor: pointer; transition: background 160ms; }
  span { position: absolute; left: 2px; top: 2px; width: 18px; height: 18px; border-radius: 9px; background: var(--muted); transition: left 160ms ease-out; }
  .on { border-color: transparent; background: var(--accent); }
  .on span { left: 18px; background: var(--on-accent); }
</style>
