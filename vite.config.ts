import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function devCspPlugin(): Plugin {
  return {
    name: 'dev-csp-relaxation',
    apply: 'serve',
    transformIndexHtml(html) {
      return html
        .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
        .replace("connect-src 'self'", "connect-src 'self' ws://127.0.0.1:5173 http://127.0.0.1:5173");
    }
  };
}

export default defineConfig({
  plugins: [react(), devCspPlugin()],
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true }
});
