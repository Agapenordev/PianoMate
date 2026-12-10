<script lang="ts">
  import { img } from '../ipc';
  let { source, fit = 'cover', radius = 8, alt = '' }: { source: string; fit?: string; radius?: number; alt?: string } = $props();
</script>

<div class="picture" style:border-radius="{radius}px">
  {#if source}<img src={img(source)} {alt} style:object-fit={fit} />{/if}
</div>

<style>
  .picture { overflow: hidden; background: var(--paper-deep); width: 100%; height: 100%; }
  img { width: 100%; height: 100%; display: block; }
</style>
