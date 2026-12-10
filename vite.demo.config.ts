import { defineConfig } from 'vite';

// Static build of the demo/docs site -> demo-dist/
// Served from GitHub Pages at https://kpenfound.github.io/ftlui/, so assets
// need the /ftlui/ prefix. Override with DEMO_BASE for other hosts.
export default defineConfig({
  base: process.env.DEMO_BASE ?? '/ftlui/',
  build: { outDir: 'demo-dist' },
});
