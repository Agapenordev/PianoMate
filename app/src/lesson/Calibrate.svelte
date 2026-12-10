<script lang="ts">
  import { act, type View } from '../ipc';
  import Btn from '../widgets/Btn.svelte';
  import KeyProgress from '../widgets/KeyProgress.svelte';
  let { view }: { view: View } = $props();
</script>

<div class="calibrate">
  <h1>Calibrate timing</h1>
  <p class="text">Tap any key along with the click, as evenly as you can. Eight taps is enough.</p>
  <div class="taps"><KeyProgress count={8} done={view.calibrationTaps} keyWidth={28} height={40} /></div>
  <p class="result">{view.calibrationResult}</p>
  <div class="actions">
    <Btn primary={false} text="Start over" onclick={() => act({ type: 'calibrate' })} />
    <Btn text="Done" onclick={() => act({ type: 'home' })} />
  </div>
</div>

<style>
  .calibrate { height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 12px; }
  h1, p { margin: 0; }
  h1 { font: 400 48px/1.1 var(--serif); color: var(--ink); }
  .text { max-width: min(560px, calc(100% - 80px)); font-size: 18px; color: var(--muted); text-align: center; }
  .taps { margin-top: 16px; }
  .result { height: 40px; display: grid; place-items: center; font-size: 15px; font-weight: 500; color: var(--good); }
  .actions { display: flex; gap: 12px; }
</style>
