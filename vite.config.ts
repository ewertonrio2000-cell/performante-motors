import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,         // Performante Motors (storefront público)
    strictPort: true,   // falha se 5173 estiver ocupada — evita pegar porta de outro projeto
    host: true,         // expõe na rede local também
  },
})
