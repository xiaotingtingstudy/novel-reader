import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173
  },
  base: './',
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true,
    target: 'ES2022'
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'ES2022'
    }
  }
})
