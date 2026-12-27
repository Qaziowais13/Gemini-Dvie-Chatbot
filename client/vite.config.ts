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

// The browser calls /api on the client's own origin; this forwards it to the API server.
const apiProxy = {
  '/api': {
    target: process.env.API_URL ?? 'http://localhost:8000',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  // Serves the production build (`npm run start`), e.g. on Railway.
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 4173),
    allowedHosts: [process.env.RAILWAY_PUBLIC_DOMAIN ?? ''].filter(Boolean),
    proxy: apiProxy,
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
