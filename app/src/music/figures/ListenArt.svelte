<!-- Listen and play it back: a speaker sending out sound waves, gently pulsing. -->
<div class="listen">
  <svg width="200" height="120" viewBox="0 0 200 120" aria-hidden="true">
    <path transform="translate(40 30)" d="M 4 20 L 18 20 L 36 4 L 36 56 L 18 40 L 4 40 Z" fill="var(--ink)" />
    {#each [0, 1, 2] as i}
      <path class="wave" style:animation-delay="{-i * 467}ms" d="M 108 48 Q 120 60 108 72" fill="none" stroke="var(--accent)" stroke-width="3" />
    {/each}
  </svg>
  <p>Listen, then play it back. The notes appear once you have it.</p>
</div>

<style>
  .listen { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .wave { transform-origin: 100px 60px; animation: wave 1400ms linear infinite; }
  @keyframes wave {
    from { transform: scale(1); opacity: 1; }
    to { transform: scale(3); opacity: 0; }
  }
  p { margin: 0; font-size: 13px; color: var(--muted); }
</style>
