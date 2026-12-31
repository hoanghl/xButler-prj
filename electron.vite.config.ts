import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';
import type { Plugin } from 'vite';

// The dev server needs more than the built app: React's inline refresh script,
// Vite's injected <style> tags and its live-update WebSocket.
function contentSecurityPolicy(isDevServer: boolean): string {
  const inlineInDev = isDevServer ? " 'unsafe-inline'" : '';
  return [
    "default-src 'self'",
    `script-src 'self'${inlineInDev}`,
    `style-src 'self'${inlineInDev}`,
    `connect-src 'self'${isDevServer ? ' ws://localhost:*' : ''}`,
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

const contentSecurityPolicyPlugin: Plugin = {
  name: 'xbutler:content-security-policy',
  transformIndexHtml: {
    // Runs after the React plugin, so the policy is placed above the script it injects.
    order: 'post',
    handler: (_html, { server }) => [
      {
        tag: 'meta',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: contentSecurityPolicy(server !== undefined),
        },
        injectTo: 'head-prepend',
      },
    ],
  },
};

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [react(), contentSecurityPolicyPlugin],
  },
});
