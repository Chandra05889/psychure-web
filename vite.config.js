import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8052',
        changeOrigin: true,
        secure: false,
      },
      '/profile-images': {
        target: 'http://localhost:8052',
        changeOrigin: true,
        secure: false,
      },
      '/videos': {
        target: 'http://localhost:8052',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
