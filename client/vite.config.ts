import { defineConfig } from 'vitest/config';
import type { PluginOption } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import * as path from 'node:path';
import { visualizer } from 'rollup-plugin-visualizer';

const ReactCompilerConfig = { target: '19' };

export default defineConfig({
  root: path.resolve(__dirname),
  base: './',
  plugins: [
    react({
      babel: { plugins: [['babel-plugin-react-compiler', ReactCompilerConfig]] },
    }),
    tailwindcss(),
    visualizer({ filename: 'dist/stats.html', gzipSize: true, open: false }) as PluginOption,
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5150',
      '/state': 'http://localhost:5150',
      '/config': 'http://localhost:5150',
      '/security': 'http://localhost:5150',
      '/upload': 'http://localhost:5150',
      '/njsPC': 'http://localhost:5150',
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        dashboard: path.resolve(__dirname, 'index.html'),
        messageManager: path.resolve(__dirname, 'messageManager.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.test.*', 'src/main-*.tsx'],
    },
  },
});
