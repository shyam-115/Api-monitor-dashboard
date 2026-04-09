import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Any request starting with /api-v1 will be sent to the PrepMate server
      '/api-v1': {
        target: 'https://prep-mate-z32n.onrender.com/api/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-v1/, ''),
      },
    },
  },
})
