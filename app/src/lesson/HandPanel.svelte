<script lang="ts">
  import type { View } from '../ipc';
  import KeyDiagram from '../music/KeyDiagram.svelte';
  // Where the hands go, what the music contains, and how to play it well.
  let { view }: { view: View } = $props();
</script>

<aside>
  <h3>Hand position</h3>
  <div class="center"><KeyDiagram keys={view.sideKeys} whites={view.sideWhites} fitWidth={272} maxKeyHeight={116} /></div>
  <div class="legend">
    <span><i style:background="var(--rh)"></i>Right hand</span>
    <span><i style:background="var(--lh)"></i>Left hand</span>
  </div>
  {#each view.sideHands as line}<p class="hand">{line}</p>{/each}
  <hr />
  <h3>What you are playing</h3>
  {#each view.sideFacts as fact}<p class="fact">{fact}</p>{/each}
  {#if view.sideTips.length > 0}
    <hr />
    <h3>How to play it well</h3>
    {#each view.sideTips as tip}<p class="tip">{tip}</p>{/each}
  {/if}
</aside>

<style>
  aside { width: 312px; display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  h3 { margin: 0; font-size: 13px; font-weight: 600; color: var(--muted); }
  .center { display: flex; justify-content: center; padding-top: 4px; }
  .legend { display: flex; justify-content: center; gap: 16px; font-size: 12px; color: var(--muted); }
  .legend span { display: flex; align-items: center; gap: 6px; }
  .legend i { width: 8px; height: 8px; border-radius: 2px; }
  p { margin: 0; }
  .hand { font-size: 14px; font-weight: 500; color: var(--ink); }
  hr { width: 100%; margin: 4px 0; border: 0; border-top: 1px solid var(--hairline); }
  .fact { font-size: 13px; color: var(--muted); }
  .tip { position: relative; padding-left: 14px; font-size: 13px; color: var(--ink); }
  .tip::before { content: ''; position: absolute; left: 0; top: 7px; width: 4px; height: 4px; border-radius: 2px; background: var(--accent); }
</style>
