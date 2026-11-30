import { defineConfig, loadEnv } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // 演示构建用 .env.demo 的 VITE_BASE 部署到子路径；默认根路径
    base: env.VITE_BASE || '/',
    plugins: [uni()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        // H5 开发态：相对 /api 反代到网关，避免跨域
        '/api': {
          target: 'http://192.168.20.130:8760',
          changeOrigin: true,
        },
        // config.ts 条件编译后 H5 走 /prod-api，开发态同样代理并改写前缀
        '/prod-api': {
          target: 'http://192.168.20.130:8760',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/prod-api/, '/api'),
        },
      },
    },
  }
})
