<script lang="ts">
  import { act, type View } from '../ipc';
  import Icon from '../widgets/Icon.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  import { update } from '../update';
  let { view }: { view: View } = $props();

  const learn = [
    { label: 'Today', page: 0, icon: 'home' },
    { label: 'Course', page: 1, icon: 'course' },
    { label: 'Practice', page: 5, icon: 'practice' },
    { label: 'Library', page: 2, icon: 'library' },
  ];
  const active = (page: number) => view.page === page || (page === 1 && view.page === 4);
  const here = $derived(view.stages.find((s) => s.state === 1));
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

  {#each learn as item}
    <button class="item" class:active={active(item.page)} onclick={() => act({ type: 'navigate', page: item.page })}>
      <Icon name={item.icon} />{item.label}
    </button>
  {/each}

  {#if view.nextUp.action}
    <!-- Where the learner is: one click back into the lesson. -->
    <button class="resume" aria-label="Up next: {view.nextUp.title}" onclick={() => act({ type: 'next' })}>
      <span class="label">Up next</span>
      <b>{view.nextUp.title}</b>
      {#if here}
        <span class="stage">Stage {here.number} · {here.title}</span>
        <KeyProgress count={here.total} done={here.done} current={here.done} height={12} />
      {/if}
    </button>
  {/if}

  <div class="grow"></div>

  <div class="week" aria-label="This week">
    <div class="row"><span>This week</span><span class="streak">{view.streak}</span></div>
    <div class="days">
      {#each view.week as day}<span class="day" class:today={day.today}><i class:some={day.minutes > 0}></i>{day.label}</span>{/each}
    </div>
  </div>
  <button class="item" class:active={active(3)} aria-label={$update.kind === 'available' ? 'Settings, update available' : 'Settings'} onclick={() => act({ type: 'navigate', page: 3 })}>
    <Icon name="settings" />Settings{#if $update.kind === 'available'}<span class="badge">Update</span>{/if}
  </button>
  <div class="device"><i class:on={view.midiConnected}></i><span>{view.device}</span></div>
</nav>

<style>
  nav { width: 256px; flex-shrink: 0; display: flex; flex-direction: column; gap: 2px; padding: 20px 12px 16px; background: var(--night); border-right: 1px solid var(--hairline); overflow-y: auto; }
  .brand { display: flex; align-items: center; gap: 10px; padding: 4px 0 24px 12px; font-size: 17px; font-weight: 600; color: var(--ink); }
  .item { height: 36px; flex-shrink: 0; display: flex; align-items: center; gap: 12px; padding: 0 12px; border-radius: 8px; border: 1px solid transparent; background: transparent; font-size: 14px; font-weight: 500; color: var(--muted); cursor: pointer; transition: background 140ms, color 140ms; }
  .item:hover { background: var(--ivory); color: var(--ink); }
  .item.active { background: var(--paper-deep); border-color: var(--hairline); color: var(--ink); }
  .badge { margin-left: auto; padding: 2px 8px; border-radius: 999px; background: var(--accent-soft); font-size: 11px; color: var(--accent); }
  .resume { margin-top: 24px; display: flex; flex-direction: column; gap: 6px; padding: 14px; border: 1px solid var(--hairline); border-radius: 12px; background: var(--ivory); text-align: left; cursor: pointer; transition: border-color 140ms; }
  .resume:hover { border-color: var(--accent); }
  .label { font-size: 12px; font-weight: 500; color: var(--accent); }
  .resume b { font-size: 14px; font-weight: 500; color: var(--ink); line-height: 1.3; }
  .stage { font-size: 12px; color: var(--muted); padding-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .grow { flex: 1; min-height: 24px; }
  .week { display: flex; flex-direction: column; gap: 10px; padding: 12px; margin-bottom: 8px; font-size: 12px; color: var(--muted); }
  .row { display: flex; justify-content: space-between; }
  .streak { font-weight: 500; color: var(--ink); }
  .days { display: flex; justify-content: space-between; }
  .day { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 11px; color: var(--faint); }
  .day.today { color: var(--ink); }
  .day i { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--faint); }
  .day i.some { border: 0; background: var(--accent); }
  .device { display: flex; gap: 8px; margin-top: 8px; padding: 12px 12px 0; border-top: 1px solid var(--hairline); font-size: 12px; color: var(--muted); }
  .device i { width: 8px; height: 8px; margin-top: 5px; flex-shrink: 0; border-radius: 4px; background: var(--faint); }
  .device i.on { background: var(--good); }
</style>
