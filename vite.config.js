import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: { rollupOptions: { input: ['index.html', 'reserve.html'] } }
})
