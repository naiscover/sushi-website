import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { business } from './src/lib/google.js'

// GitHub Pages answers any missing address with 404.html, at whatever depth, so its
// relative links need a fixed starting point.
const HOME = '/sushi-website/'

/** Writes the business details into the front page, where search engines look, and the base into 404.html. */
const headTags = {
  name: 'head-tags',
  transformIndexHtml: (html, { path, server }) => {
    if (path === '/index.html') return [{ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(business), injectTo: 'head' }]
    if (path === '/404.html' && !server) return [{ tag: 'base', attrs: { href: HOME }, injectTo: 'head-prepend' }]
  }
}

export default defineConfig({
  plugins: [react(), headTags],
  base: './',
  build: { rollupOptions: { input: ['index.html', 'reserve.html', '404.html'] } }
})
