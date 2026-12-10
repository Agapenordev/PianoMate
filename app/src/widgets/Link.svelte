<script lang="ts">
  let { text, onclick }: { text: string; onclick?: () => void } = $props();
</script>

<button {onclick}>{text}</button>

<style>
  button { border: 0; padding: 0; background: none; font-size: 13px; font-weight: 500; color: var(--muted); cursor: pointer; }
  button:hover { color: var(--ink); }
</style>
