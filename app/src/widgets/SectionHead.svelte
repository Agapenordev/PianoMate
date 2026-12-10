<script lang="ts">
  let { title, note = '' }: { title: string; note?: string } = $props();
</script>

<div class="head"><h2>{title}</h2><span>{note}</span></div>

<style>
  .head { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 12px; border-bottom: 1px solid var(--hairline); }
  h2 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); }
  span { font-size: 13px; color: var(--muted); }
</style>
