import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      imports: ['vue', 'vue-router', 'pinia'],
      dts: 'src/auto-imports.d.ts',
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: 'src/components.d.ts',
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@codemirror/state': resolve(
        __dirname,
        './node_modules/@codemirror/state'
      ),
      '@codemirror/view': resolve(__dirname, './node_modules/@codemirror/view'),
      '@codemirror/language': resolve(
        __dirname,
        './node_modules/@codemirror/language'
      ),
    },
  },
  optimizeDeps: {
    include: [
      '@codemirror/state',
      '@codemirror/view',
      '@codemirror/language',
      '@codemirror/commands',
    ],
  },
  build: {
    commonjsOptions: {
      include: [/@codemirror\/*/],
    },
    terserOptions: {
      compress: {
        drop_console: true, // 去除 console 语句
      },
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        // target: process.env.VITE_API_URL || 'http://localhost:4000/',
        target: process.env.VITE_API_URL || 'http://82.156.103.216:4000',
        changeOrigin: true,
      },
    },
  },
})
