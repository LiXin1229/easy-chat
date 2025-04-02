import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve('src/renderer/src')
      }
    },
    plugins: [vue()]
    // hmr: true,
    // port: 4000, // 此配置指定了开发服务器所使用的端口号
    // proxy: {
    //   '/api': {
    //     // 当请求的 URL 以 /api 开头时，就会触发代理规则
    //     target: 'http://localhost:5050', // 当请求的 URL 以 /api 开头时，请求会被转发到 http://localhost:5050 这个地址
    //     changeOrigin: true, // 修改请求头中的 Origin 字段，使其与目标地址保持一致
    //     rewrite: (path) => path.replace(/^\/api/, '') // 对请求的路径进行重写，去掉 "/api"
    //   }
    // }
  }
})
