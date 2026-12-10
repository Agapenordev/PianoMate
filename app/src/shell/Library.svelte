<script lang="ts">
  import type { View } from '../ipc';
  import Page from '../widgets/Page.svelte';
  import PageTitle from '../widgets/PageTitle.svelte';
  import Picture from '../widgets/Picture.svelte';
  let { view }: { view: View } = $props();
</script>

<Page>
  <PageTitle title="Library" subtitle="The classics of piano teaching that PianoMate's road draws on. All of them are in the public domain." />
  {#each view.books as book}
    <section>
      <div class="cover"><Picture source={book.image} /></div>
      <div class="text">
        <h2>{book.title}</h2>
        <p class="by">{book.byline}</p>
        <p>{book.blurb}</p>
        <p class="used">{book.used}</p>
      </div>
    </section>
  {/each}
</Page>

<style>
  section { display: flex; gap: 20px; margin-bottom: 16px; padding: 16px 24px 16px 16px; border: 1px solid var(--hairline); border-radius: 16px; background: var(--ivory); }
  .cover { width: 96px; height: 128px; flex-shrink: 0; }
  .text { display: flex; flex-direction: column; justify-content: center; gap: 6px; }
  h2, p { margin: 0; }
  h2 { font-size: 18px; font-weight: 600; color: var(--ink); }
  p { font-size: 14px; color: var(--muted); }
  .by { font-size: 13px; }
  .used { font-size: 13px; color: var(--ink); }
</style>
