import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

/** Mounts the SMTP contact endpoint inside `npm run dev`, so no second server is needed. */
function contactApi(mode: string): Plugin {
  return {
    name: 'contact-api',
    configureServer(server) {
      // load .env (all keys, not just VITE_*) for the mail handler only; never reaches the browser
      Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
      server.middlewares.use('/api/contact', async (req, res) => {
        const { handleContact } = await import('./server/contact.mjs');
        return handleContact(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), contactApi(mode)],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}));
