import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const path = require("path")

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [vue()],
})
