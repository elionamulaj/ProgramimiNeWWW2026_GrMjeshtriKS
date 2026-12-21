import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  root: 'frontend',
  plugins: [react()],
  server: { fs: { allow: [resolve('frontend'), resolve('node_modules')] } },
  build: { chunkSizeWarningLimit: 650 },
})
