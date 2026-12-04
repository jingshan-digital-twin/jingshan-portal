import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { FORUM_SEED_COMMENTS, FORUM_SEED_POSTS } from './forumSeed.ts'

interface Entry {
  id: string
  author: string
  body: string
  createdAt: string
  category?: string
  title?: string
  postId?: string
  parentId?: string | null
}

const root = process.env.JINGSHAN_FORUM_DIR || join(homedir(), '.jingshan-portal', 'forum')
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
let seeded = false
function ensureSeeded() {
  if (seeded) return
  const marker = join(root, '.seeded-v1')
  if (existsSync(marker)) {
    seeded = true
    return
  }
  const postsDir = join(root, 'posts')
  mkdirSync(postsDir, { recursive: true })
  for (const post of FORUM_SEED_POSTS) {
    const file = join(postsDir, post.id + '.json')
    if (!existsSync(file)) writeFileSync(file, JSON.stringify(post), 'utf8')
  }
  for (const comment of FORUM_SEED_COMMENTS) {
    const dir = join(root, 'comments', comment.postId)
    mkdirSync(dir, { recursive: true })
    const file = join(dir, comment.id + '.json')
    if (!existsSync(file)) writeFileSync(file, JSON.stringify(comment), 'utf8')
  }
  writeFileSync(marker, new Date().toISOString(), 'utf8')
  seeded = true
}
function entries(folder: string): Entry[] {
  mkdirSync(folder, { recursive: true })
  return readdirSync(folder).filter(name => name.endsWith('.json')).map(name => JSON.parse(readFileSync(join(folder, name), 'utf8')))
}
function save(folder: string, entry: Entry) {
  mkdirSync(folder, { recursive: true })
  const path = join(folder, entry.id)
  writeFileSync(path + '.tmp', JSON.stringify(entry), { flag: 'wx' })
  renameSync(path + '.tmp', path + '.json')
}
class BadInput extends Error {}
function field(input: Record<string, unknown>, key: string, max: number) {
  const value = input[key]
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new BadInput()
  return value.trim()
}
export async function forumApi(req: IncomingMessage, res: ServerResponse) {
  function send(status: number, data: unknown) {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(data))
  }
  try {
    ensureSeeded()
    const url = new URL(req.url!, 'http://localhost')
    const match = /^\/api\/v1\/forum\/posts(?:\/([^/]+)\/comments)?$/.exec(url.pathname)
    if (!match) return send(404, {})
    const postId = match[1]
    const posts = join(root, 'posts')
    const folder = postId ? join(root, 'comments', postId) : posts
    if (postId && (!uuid.test(postId) || !entries(posts).some(p => p.id === postId))) return send(404, {})
    if (req.method === 'GET') {
      const data = entries(folder).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
      if (postId) return send(200, data)
      const offset = Number(url.searchParams.get('offset') || 0)
      if (!Number.isSafeInteger(offset) || offset < 0) return send(400, {})
      const category = url.searchParams.get('category')
      const page = data.reverse().filter(p => !category || p.category === category).slice(offset, offset + 20)
      return send(200, page.map(p => ({ ...p, commentCount: entries(join(root, 'comments', p.id)).length })))
    }
    if (req.method !== 'POST') return send(405, {})
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415, {})
    const chunks: Buffer[] = []
    let bytes = 0
    for await (const chunk of req) {
      bytes += chunk.length
      if (bytes > 32768) return send(413, {})
      chunks.push(Buffer.from(chunk))
    }
    let input
    try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new BadInput() }
    if (!input || typeof input !== 'object') throw new BadInput()
    const entry: Entry = { id: randomUUID(), author: field(input, 'author', 24), body: field(input, 'body', postId ? 1000 : 5000), createdAt: new Date().toISOString() }
    if (postId) {
      entry.postId = postId
      entry.parentId = input.parentId ?? null
      if (entry.parentId !== null && !entries(folder).some(c => c.id === entry.parentId)) throw new BadInput()
    } else {
      entry.title = field(input, 'title', 80)
      entry.category = field(input, 'category', 12)
      if (!['经验帖', '求问帖'].includes(entry.category)) throw new BadInput()
    }
    save(folder, entry)
    send(201, entry)
  } catch (error) {
    send(error instanceof BadInput ? 400 : 500, {})
  }
}
