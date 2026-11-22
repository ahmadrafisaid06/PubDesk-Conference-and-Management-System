import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  // ⚡ MENAMBAHKAN PENGATURAN IZIN AKSES NGROK DI SINI
  server: {
    allowedHosts: ['stung-armless-helium.ngrok-free.dev', 'all']
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname || '.', 'index.html'),
        reviewer: resolve(import.meta.dirname || '.', 'reviewer.html'),
        admin: resolve(import.meta.dirname || '.', 'admin.html'),
      },
    },
  },
})
