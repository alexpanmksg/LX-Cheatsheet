import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://alexpanmksg.github.io/LX-Cheatsheet/ (a GitHub Pages
// project site), so every asset URL is prefixed with /LX-Cheatsheet/.
// If the repo is renamed or moved to a custom domain, change `base` to match.
export default defineConfig({
  base: '/LX-Cheatsheet/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 800 },
  // v86 ships its own wasm loader; don't let Vite pre-bundle it.
  optimizeDeps: { exclude: ['v86'] },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});
