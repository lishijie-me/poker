import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/poker/',
  server: {
    open: true, // 启动时自动在默认浏览器中打开应用
  },
})
