import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ["@vite/env"],
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['wdesk31', '.localhost', 'wdesk44']
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['wdesk31', '.localhost', 'wdesk44']
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  
})
