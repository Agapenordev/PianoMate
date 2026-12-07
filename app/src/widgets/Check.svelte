<script lang="ts">
  let { color = 'var(--good)', width = 15, height = 11 }: { color?: string; width?: number; height?: number } = $props();
</script>

<svg {width} {height} viewBox="0 0 16 11.5" fill="none" aria-hidden="true">
  <path d="M 1 6 L 5.5 10.5 L 15 1" stroke={color} stroke-width="2" />
</svg>
