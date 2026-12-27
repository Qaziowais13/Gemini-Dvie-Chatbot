import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function resolveManualChunk(id: string): string | undefined {
  if (!id.includes('node_modules')) return undefined;
  if (id.includes('/three/') || id.includes('\\three\\')) return 'vendor-three';
  if (id.includes('highlight.js')) return 'vendor-highlight';
  if (id.includes('lucide-react')) return 'vendor-icons';
  if (
    id.includes('react-markdown') ||
    id.includes('remark-') ||
    id.includes('rehype-') ||
    id.includes('micromark') ||
    id.includes('mdast') ||
    id.includes('hast') ||
    id.includes('unist') ||
    id.includes('vfile') ||
    id.includes('unified')
  ) {
    return 'vendor-markdown';
  }
  if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
    return 'vendor-react';
  }
  return undefined;
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks: resolveManualChunk,
      },
    },
  },
});
