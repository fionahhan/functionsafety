import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/safety-hw/',
  server: { port: 1423, host: true },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } }
})
