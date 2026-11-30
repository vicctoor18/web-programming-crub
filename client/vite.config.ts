import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The dev server forwards /api and /auth to Express, so cookies stay same-origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
      '/auth': 'http://localhost:4000',
    },
  },
});
