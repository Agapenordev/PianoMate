<script lang="ts">
  let { kicker = '', title, subtitle = '' }: { kicker?: string; title: string; subtitle?: string } = $props();
</script>

<header>
  {#if kicker}<p class="kicker">{kicker}</p>{/if}
  <h1>{title}</h1>
  {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
</header>

<style>
  header { display: flex; flex-direction: column; gap: 8px; padding-bottom: 32px; }
  p, h1 { margin: 0; }
  .kicker { font-size: 13px; font-weight: 500; color: var(--muted); }
  h1 { font: 400 48px/1.1 var(--serif); color: var(--ink); }
  .subtitle { font-size: 15px; color: var(--muted); }
</style>
