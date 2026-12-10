import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { readFile } from 'node:fs/promises';

export default defineConfig({
  plugins: [
    svelte(),
    {
      // Dev server only: /content/images/* from the repository, so Playwright fixtures show their pictures.
      name: 'content-images',
      configureServer(server) {
        server.middlewares.use('/content/images', async (req, res, next) => {
          const name = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\/+/, '');
          if (name.includes('..')) return next();
          try {
            res.end(await readFile(new URL(`../content/images/${name}`, import.meta.url)));
          } catch {
            next();
          }
        });
      },
    },
  ],
  clearScreen: false,
  server: { port: 5173, strictPort: true },
});
