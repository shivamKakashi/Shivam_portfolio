import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works at any address: the GitHub Pages
  // sub-path (/Shivam_portfolio/), a custom domain or the root of a user site.
  base: './',
  // Listen on all network interfaces so phones and other devices on the same Wi-Fi can open the site.
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
})
