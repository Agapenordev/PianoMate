<!-- A live beat: four counts, the first one stronger. -->
<div class="pulse">
  <div class="beats">
    {#each [0, 1, 2, 3] as i}
      <div class="slot"><div class="dot" class:first={i === 0} style:animation-delay="{i * 700}ms">{i + 1}</div></div>
    {/each}
  </div>
  <p>count with it: ONE, two, three, four</p>
</div>

<style>
  .pulse { display: flex; flex-direction: column; gap: 14px; }
  .beats { display: flex; justify-content: center; gap: 34px; }
  .slot { width: 64px; height: 64px; display: grid; place-items: center; }
  .dot { width: 62%; height: 62%; display: grid; place-items: center; border-radius: 50%; background: var(--paper-deep); font-size: 22px; font-weight: 500; color: var(--muted); animation: beat 2800ms infinite steps(1, end); }
  .dot.first { border: 2px solid var(--accent); }
  /* Each dot is "now" for one beat in four, shrinking as the beat passes. */
  @keyframes beat {
    0% { width: 100%; height: 100%; background: var(--accent); color: var(--on-accent); }
    25%, 100% { width: 62%; height: 62%; background: var(--paper-deep); color: var(--muted); }
  }
  p { margin: 0; font-size: 12px; color: var(--muted); text-align: center; }
</style>
