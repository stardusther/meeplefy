import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    origin: 'http://localhost:3000',
    port: 3000, // Change local port to 3000
  },
})
