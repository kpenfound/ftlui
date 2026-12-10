import { defineConfig } from 'vite';

// Standalone build: `pnpm build` also writes dist/ftlui.standalone.js with lit
// inlined, for pages that load one file and have no bundler or import map.
export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'ftlui.standalone.js',
    },
  },
});
