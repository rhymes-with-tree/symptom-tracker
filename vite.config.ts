import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://rhymes-with-tree.github.io/symptom-tracker/
  base: '/symptom-tracker/',
  plugins: [preact()],
})
