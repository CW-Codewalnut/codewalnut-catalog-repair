import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { proxy: {
    '/api/auth': { target: process.env.VITE_AUTH_TARGET || 'http://localhost:8081' },
    '/api/products': { target: process.env.VITE_CATALOG_TARGET || 'http://localhost:8082' }
  } }
});
