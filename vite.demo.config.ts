import { defineConfig } from 'vite';

// Static build of the demo/docs site -> demo-dist/
export default defineConfig({
  build: { outDir: 'demo-dist' },
});
