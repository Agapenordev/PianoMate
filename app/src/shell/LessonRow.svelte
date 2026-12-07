<script lang="ts">
  import type { Card } from '../ipc';
  import Check from '../widgets/Check.svelte';
  let { card, onclick }: { card: Card; onclick: () => void } = $props();
  const stars = $derived([1, 2, 3].map((n) => (card.stars >= n ? '★' : '☆')).join(''));
</script>

<button class="row" aria-label={card.title} {onclick}>
  {#if card.number}
    <!-- A key-cap with the lesson number -->
    <span class="cap" class:done={card.done}>{#if card.done}<Check />{:else}{card.number}{/if}</span>
  {/if}
  <span class="text"><b>{card.title}</b><small>{card.summary}</small></span>
  {#if card.done && card.number}<span class="stars">{stars}</span>{/if}
  <span class="go" class:done={card.done}>{card.done ? 'Play again' : 'Start'}</span>
</button>

<style>
  .row { width: 100%; height: 76px; display: flex; align-items: center; gap: 16px; padding: 0 16px 0 12px; border: 0; border-radius: 12px; background: transparent; text-align: left; cursor: pointer; transition: background 140ms; }
  .row:hover { background: var(--paper-deep); }
  .cap { width: 36px; height: 40px; flex-shrink: 0; display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--hairline); background: var(--ivory); font-size: 14px; font-weight: 500; color: var(--muted); }
  .cap.done { border: 0; background: var(--good-soft); }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .text b, .text small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  b { font-size: 16px; font-weight: 500; color: var(--ink); }
  small { font-size: 13px; color: var(--muted); }
  .stars { font-size: 16px; color: var(--accent); }
  .go { font-size: 13px; font-weight: 500; color: var(--ink); }
  .go.done { color: var(--muted); }
</style>
