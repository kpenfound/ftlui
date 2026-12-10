import { defineConfig } from 'vite';

// Library build: `pnpm build` -> dist/ftlui.js (lit stays external).
// Dev server: `pnpm dev` serves the demo at index.html.
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'ftlui.js',
    },
    rollupOptions: {
      external: [/^lit/],
    },
  },
});
