import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Sajcete be-sor'at GitHub Pages (project site) raje mikone;
  // sadegi '/assets/...' baraye sayt-e zir-e subpath 404 mikonad.
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: '0.0.0.0', allowedHosts: true },
})
