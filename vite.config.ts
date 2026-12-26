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

function webConnectCsp(): Plugin {
  return {name: 'web-connect-csp', transformIndexHtml(html) { return html.replace("connect-src 'self'","connect-src 'self' https://api.github.com https://openrouter.ai"); }};
}

export default defineConfig(({mode}) => ({
  plugins: [react(), devCspPlugin(), ...(mode === 'web' ? [webConnectCsp()] : [])],
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true }
}));
