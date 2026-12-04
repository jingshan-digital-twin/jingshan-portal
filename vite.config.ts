import { defineConfig, loadEnv } from 'vite'
import { mockPortalApi } from './server/mockPortalApi.ts'
import vue from '@vitejs/plugin-vue'

// 前后端分离：开发时将 /api 代理到 Spring Boot 后端（默认 127.0.0.1:8080，可通过 API_TARGET 覆盖）
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['API_', 'VITE_'])
  const mock = (process.env.VITE_USE_MOCK ?? env.VITE_USE_MOCK) !== 'false'
  const apiTarget = process.env.API_TARGET ?? env.API_TARGET ?? 'http://127.0.0.1:8080'
  return {
    plugins: [mock && mockPortalApi(), vue()],
    server: {
      host: '0.0.0.0',
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          configure(proxy) {
            proxy.on('proxyReq', (outgoing, incoming) => {
              // Preserve same-origin requests when the public address uses a forwarded port.
              const origin = incoming.headers.origin
              if (!origin) return
              try {
                const page = new URL(origin)
                if (['http:', 'https:'].includes(page.protocol) && page.host === incoming.headers.host) {
                  outgoing.setHeader('Origin', new URL(apiTarget).origin)
                }
              } catch { /* Leave invalid origins to backend validation. */ }
            })
          },
        },
      },
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}'],
      },
    },
  }
})
