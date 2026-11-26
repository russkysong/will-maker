import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/app/',
  server: {
    port: 23191,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:23193',
        changeOrigin: true,
      },
    },
  },
})
