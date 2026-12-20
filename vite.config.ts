import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Fetches the main font with the page instead of after the CSS, so text does not
// change size when the font arrives.
const preloadFont: Plugin = {
  name: 'preload-font',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { bundle }) {
      const file = Object.keys(bundle ?? {}).find((f) => /dm-sans-latin-opsz-normal.*\.woff2$/.test(f))
      if (!file) return []
      return [{ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${file}`, crossorigin: '' }, injectTo: 'head' }]
    },
  },
}

export default defineConfig({
  plugins: [react(), preloadFont],
  // Relative asset paths, so the build works at any address: the GitHub Pages
  // sub-path (/Shivam_portfolio/), a custom domain or the root of a user site.
  base: './',
  // Listen on all network interfaces so phones and other devices on the same Wi-Fi can open the site.
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
})
