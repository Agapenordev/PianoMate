<script lang="ts">
  import type { Choice } from '../ipc';
  let { choice, index, onclick }: { choice: Choice; index: number; onclick: () => void } = $props();
</script>

<button data-choice class="s{choice.state}" disabled={choice.state !== 0} aria-label={choice.text} {onclick}>
  <!-- The number key that answers it -->
  <span class="cap">{index + 1}</span>{choice.text}
</button>

<style>
  button { position: relative; height: 56px; min-width: 128px; padding: 0 28px 0 44px; border: 1px solid var(--hairline); border-radius: 12px; background: var(--ivory); font-size: 18px; font-weight: 500; color: var(--ink); cursor: pointer; transition: background 160ms, border-color 160ms, opacity 160ms; }
  button.s0:hover { background: var(--raised); border-color: var(--faint); }
  .s1 { border-color: var(--good); background: var(--good); color: var(--on-ink); cursor: default; }
  .s2 { background: transparent; opacity: 0.4; cursor: default; }
  .cap { position: absolute; left: 12px; top: 50%; width: 20px; height: 20px; transform: translateY(-50%); display: grid; place-items: center; border: 1px solid var(--hairline); border-radius: 4px; font-size: 11px; color: var(--muted); }
  .s1 .cap { border-color: color-mix(in srgb, var(--on-ink) 50%, transparent); color: var(--on-ink); }
</style>
