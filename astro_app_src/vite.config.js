import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  base: './',
  plugins: [vue(), viteSingleFile()],
  optimizeDeps: { exclude: ['swisseph-wasm'] },
  build: { target: 'es2022' },
})
