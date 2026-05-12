import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@ds': path.resolve(__dirname, './design-system/components'),
    },
  },
  server: {
    /** Listen on IPv4 + IPv6 so `localhost` and `127.0.0.1` both reach Vite reliably. */
    host: true,
    port: 5273,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5274',
        changeOrigin: true,
      },
    },
  },
})
