import { readFileSync } from 'node:fs'
import type { Connect, Plugin } from 'vite'

import { forumApi } from './forum'
import { createLocalSessions } from './localSessions'

export function siteAccess(target: string, mock: boolean): Plugin {
  const local = mock ? createLocalSessions() : null
  const gate = readFileSync(new URL('./access.html', import.meta.url), 'utf8')
  const guard: Connect.NextHandleFunction = async (req, res, next) => {
    const path = (req.url ?? '/').split('?')[0]
    res.setHeader('Cache-Control', 'private, no-store')
    if (local) {
      if (path === '/api/v1/session') {
        await local.handle(req, res)
        return
      }
      if (local.authenticated(req)) {
        if (path.startsWith('/api/v1/forum/')) return forumApi(req, res)
        if (!path.startsWith('/api/')) return next()
        res.statusCode = 404
        return res.end()
      }
    } else {
      if (path.startsWith('/api/')) return next()
      try {
        const status = await fetch(new URL('/api/v1/session', target), {
          headers: { cookie: req.headers.cookie ?? '' },
          signal: AbortSignal.timeout(4000),
        })
        if (status.ok && (await status.json()).authenticated === true) return next()
      } catch { /* Keep the site locked while the session service is unavailable. */ }
    }
    if (req.method === 'GET' && (req.headers.accept ?? '').includes('text/html')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(gate)
    } else {
      res.statusCode = 401
      res.end()
    }
  }
  return {
    name: 'site-access',
    configureServer(server) { server.middlewares.use(guard) },
    configurePreviewServer(server) { server.middlewares.use(guard) },
  }
}
