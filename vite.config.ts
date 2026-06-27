import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
  // Backend targets for the dev proxy. The browser only ever talks to the Vite
  // dev server (same origin), so there is no CORS preflight; Vite forwards the
  // request server-side to these plugins. `ws: true` also proxies the live
  // WebSocket streams, and `rewrite` strips the `/api/<plugin>` prefix so the
  // backend sees its original paths (/bestbidask, /ws/bestbidask, ...).
  const env = loadEnv(mode, process.cwd(), '');
  const polymarket = env.VITE_POLYMARKET_HTTP || 'http://localhost:8080';
  const kalshi = env.VITE_KALSHI_HTTP || 'http://localhost:8081';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/api/polymarket': {
          target: polymarket,
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(/^\/api\/polymarket/, ''),
        },
        '/api/kalshi': {
          target: kalshi,
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(/^\/api\/kalshi/, ''),
        },
      },
    },
  };
});
