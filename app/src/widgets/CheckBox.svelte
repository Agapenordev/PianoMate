<script lang="ts">
  import Check from './Check.svelte';
  let { checked, label, ontoggle }: { checked: boolean; label: string; ontoggle?: () => void } = $props();
</script>

<button role="checkbox" aria-checked={checked} aria-label={label} class:checked onclick={ontoggle}>
  {#if checked}<Check color="var(--on-ink)" width={12} height={9} />{/if}
</button>

<style>
  button { width: 20px; height: 20px; flex-shrink: 0; padding: 0; display: grid; place-items: center; border-radius: 6px; border: 1.5px solid var(--faint); background: transparent; cursor: pointer; transition: background 140ms; }
  button:hover { border-color: var(--ink); }
  .checked { border: 0; background: var(--good); }
</style>
