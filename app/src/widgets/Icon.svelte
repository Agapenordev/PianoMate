<script lang="ts">
  // One line-icon set: 20 × 20 paths, 1.5 stroke, coloured by the text around them.
  const paths: Record<string, string> = {
    home: 'M 3 9.5 L 10 3 L 17 9.5 M 5 8 V 17 H 15 V 8',
    course: 'M 10 5.5 C 8 4 5 4 3 4.5 V 16 C 5 15.5 8 15.5 10 17 C 12 15.5 15 15.5 17 16 V 4.5 C 15 4 12 4 10 5.5 Z M 10 5.5 V 17',
    practice: 'M 6.5 17 L 8.5 3 H 11.5 L 13.5 17 Z M 10 13 L 15.5 5.5 M 5 17 H 15',
    library: 'M 4 4 H 8 V 17 H 4 Z M 8 6 H 12 V 17 H 8 M 12.5 7 L 15.5 6.3 L 17.5 16.3 L 14.5 17 Z',
    settings: 'M 3 6 H 17 M 3 14 H 17 M 7 3.5 V 8.5 M 13 11.5 V 16.5',
    explain: 'M 7 15 H 13 M 8 17.5 H 12 M 10 2.5 A 5 5 0 0 0 7 11.5 V 13 H 13 V 11.5 A 5 5 0 0 0 10 2.5 Z',
    quiz: 'M 10 2.5 A 7.5 7.5 0 1 0 10.01 2.5 Z M 7.8 8 A 2.2 2.2 0 1 1 10 10.2 V 11.5 M 10 14 V 14.6',
    play: 'M 6 16 A 2 2 0 1 0 6.01 16 Z M 14 14 A 2 2 0 1 0 14.01 14 Z M 8 16 V 4.5 L 16 3 V 14',
    rhythm: 'M 2.5 10 H 17.5 M 5 6 V 14 M 10 6 V 14 M 15 6 V 14',
    ear: 'M 6 8 A 4.5 4.5 0 1 1 13.5 11.5 C 12 12.5 12 14 11 15.5 A 2.5 2.5 0 0 1 6.5 14.5 M 8.5 8 A 1.5 1.5 0 0 1 11 9',
    find: 'M 10 3 A 7 7 0 1 0 10.01 3 Z M 10 7 A 3 3 0 1 0 10.01 7 Z',
    close: 'M 5 5 L 15 15 M 15 5 L 5 15',
    coach: 'M 4 4 H 16 V 13 H 9 L 5.5 16.5 V 13 H 4 Z M 7 7.5 H 13 M 7 10 H 11',
    check: 'M 4.5 10.5 L 8.5 14 L 15.5 6',
    chevron: 'M 8 5 L 13 10 L 8 15',
  };
  let { name, size = 18 }: { name: string; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
  <path d={paths[name]} stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
</svg>

<style>svg { flex-shrink: 0; display: block; }</style>
