import { pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { IncomingMessage, ServerResponse } from 'node:http'

const derive = promisify(pbkdf2)
const passwordSalt = Buffer.from('f390955abee8959163714e601ecec666', 'hex')
const passwordHash = Buffer.from('281b7b3fb9d4bf09083071d30fc061a4b1d41cb55a64ad0a34653ece6214e6fe', 'hex')
const cookieName = 'js_portal_access'
const lifetime = 30 * 60 * 1000

export function createLocalSessions() {
  const sessions = new Map<string, number>()
  function token(req: IncomingMessage) {
    return req.headers.cookie?.match(/(?:^|;\s*)js_portal_access=([a-f0-9]{64})(?:;|$)/)?.[1] ?? ''
  }
  function authenticated(req: IncomingMessage) {
    const id = token(req)
    if ((sessions.get(id) ?? 0) <= Date.now()) {
      sessions.delete(id)
      return false
    }
    sessions.set(id, Date.now() + lifetime)
    return true
  }
  async function handle(req: IncomingMessage, res: ServerResponse) {
    const finish = (status: number) => { res.statusCode = status; res.end() }
    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify({ authenticated: authenticated(req) }))
    }
    if (req.method === 'DELETE') {
      sessions.delete(token(req))
      res.setHeader('Set-Cookie', cookieName + '=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
      return finish(204)
    }
    if (req.method !== 'POST') return finish(405)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415)
    let body = ''
    try {
      for await (const chunk of req) {
        body += chunk
        if (body.length > 4096) return finish(413)
      }
      const password = JSON.parse(body)?.password
      if (typeof password !== 'string' || password.length > 256) return finish(401)
      const hash = await derive(password, passwordSalt, 210000, passwordHash.length, 'sha256')
      if (!timingSafeEqual(hash, passwordHash)) return finish(401)
    } catch { return finish(400) }
    for (const [id, expiry] of sessions) if (expiry <= Date.now()) sessions.delete(id)
    sessions.delete(token(req))
    const id = randomBytes(32).toString('hex')
    sessions.set(id, Date.now() + lifetime)
    res.setHeader('Set-Cookie', cookieName + '=' + id + '; HttpOnly; SameSite=Lax; Path=/')
    finish(204)
  }
  return { authenticated, handle }
}
