<script lang="ts">
  import { act, type View } from '../ipc';
  import ProgressBar from '../widgets/ProgressBar.svelte';
  let { view }: { view: View } = $props();

  // Icons are path commands in a 20 × 20 box.
  const items = [
    { label: 'Today', page: 0, icon: 'M 3 9.5 L 10 3 L 17 9.5 M 5 8 V 17 H 15 V 8' },
    { label: 'My road', page: 1, icon: 'M 4 17 L 8 10 L 12 13 L 16 4 M 16 4 L 12.5 5 M 16 4 L 17 7.5' },
    { label: 'Practice', page: 5, icon: 'M 10 3 V 17 M 6 6 V 14 M 14 6 V 14 M 2.5 8.5 V 11.5 M 17.5 8.5 V 11.5' },
    { label: 'Library', page: 2, icon: 'M 4 4 H 9 V 17 H 4 Z M 9 6 H 13 V 17 H 9 M 13.5 7 L 16.5 6.3 L 18 16.3 L 15 17 Z' },
    { label: 'Setup', page: 3, icon: 'M 3 6 H 17 M 3 14 H 17 M 7 3.5 V 8.5 M 13 11.5 V 16.5' },
  ];
  const active = (page: number) => view.page === page || (page === 1 && view.page === 4);
</script>

<nav>
  <div class="brand">
    <!-- A tiny keyboard as the mark -->
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <rect width="22" height="18" rx="4" fill="var(--ink)" />
      {#each [0, 1, 2] as i}<rect x={i * 7 + 4} width="3" height="11" fill="var(--night)" />{/each}
    </svg>
    PianoMate
  </div>
  {#each items as item}
    <button class="item" class:active={active(item.page)} onclick={() => act({ type: 'navigate', page: item.page })}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d={item.icon} stroke="currentColor" stroke-width="1.5" /></svg>
      {item.label}
    </button>
  {/each}
  <div class="grow"></div>
  <div class="goal">
    <div class="row"><span>Your goal</span><span class="streak">{view.streak}</span></div>
    <p>{view.goal.title}</p>
    <ProgressBar value={view.progress} />
    <span>{view.progressShort}</span>
  </div>
  <div class="device">
    <i class:on={view.midiConnected}></i>
    <span>{view.device}</span>
  </div>
</nav>

<style>
  nav { width: 248px; flex-shrink: 0; display: flex; flex-direction: column; gap: 2px; padding: 24px 16px 16px; background: var(--night); border-right: 1px solid var(--hairline); }
  .brand { display: flex; align-items: center; gap: 10px; padding: 0 0 24px 12px; font-size: 18px; font-weight: 600; color: var(--ink); }
  .item { height: 36px; display: flex; align-items: center; gap: 10px; padding: 0 0 0 12px; border-radius: 8px; border: 1px solid transparent; background: transparent; font-size: 14px; font-weight: 500; color: var(--muted); cursor: pointer; transition: background 140ms; }
  .item:hover { background: var(--ivory); }
  .item.active { background: var(--paper-deep); border-color: var(--hairline); color: var(--ink); }
  .grow { flex: 1; }
  .goal { display: flex; flex-direction: column; gap: 8px; padding: 12px; font-size: 12px; color: var(--muted); }
  .row { display: flex; justify-content: space-between; }
  .streak { font-weight: 500; color: var(--accent); }
  .goal p { margin: 0; font-size: 14px; font-weight: 500; color: var(--ink); }
  .device { display: flex; gap: 8px; padding: 12px 12px 0; border-top: 1px solid var(--hairline); font-size: 12px; color: var(--muted); }
  .device i { width: 8px; height: 8px; margin-top: 5px; flex-shrink: 0; border-radius: 4px; background: var(--faint); }
  .device i.on { background: var(--good); }
</style>
