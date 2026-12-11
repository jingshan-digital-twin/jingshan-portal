import type { Connect, Plugin } from 'vite'
import { forumApi } from './forum.ts'

export function mockPortalApi(): Plugin {
  const handle: Connect.NextHandleFunction = (req, res, next) => {
    const path = (req.url ?? '/').split('?')[0]
    if (!path.startsWith('/api/')) return next()
    res.setHeader('Cache-Control', 'private, no-store')
    if (path.startsWith('/api/v1/forum/')) return forumApi(req, res)
    res.statusCode = 404
    res.end()
  }
  return {
    name: 'mock-portal-api',
    configureServer(server) { server.middlewares.use(handle) },
    configurePreviewServer(server) { server.middlewares.use(handle) },
  }
}
