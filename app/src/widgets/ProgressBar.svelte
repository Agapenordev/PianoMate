<script lang="ts">
  let { value, track = 'var(--hairline)', fill = 'var(--accent)' }: { value: number; track?: string; fill?: string } = $props();
</script>

<div class="bar" style:background={track}>
  <div style:width="{Math.max(0, Math.min(1, value)) * 100}%" style:background={fill}></div>
</div>

<style>
  .bar { height: 4px; border-radius: 2px; overflow: hidden; }
  .bar div { height: 100%; border-radius: 2px; transition: width 300ms ease-out; }
</style>
