import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Listen on all network interfaces so phones and other devices on the same Wi-Fi can open the site.
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
})
