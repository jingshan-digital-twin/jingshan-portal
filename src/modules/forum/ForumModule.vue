<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { usePortalStore } from '../../store/usePortalStore'

type Category = '经验帖' | '求问帖'
interface Message {
  id: string
  author: string
  body: string
  createdAt: string
}
interface Post extends Message {
  title: string
  category: Category
  commentCount: number
}
interface Comment extends Message {
  parentId: string | null
}
interface CommentThread {
  root: Comment
  replies: Comment[]
}

const api = '/api/v1/forum/posts'
const categories: Category[] = ['经验帖', '求问帖']
const { currentAccount } = usePortalStore()

const nickname = ref(currentAccount.value?.name?.trim() || '')
const filter = ref<Category | '全部'>('全部')
const posts = ref<Post[]>([])
const more = ref(false)
const selected = ref<Post>()
const comments = ref<Comment[]>([])
const parent = ref<Comment>()
const loading = ref(false)
const saving = ref(false)
const error = ref('')

const compose = ref<HTMLDialogElement>()
const category = ref<Category>('经验帖')
const title = ref('')
const body = ref('')
const reply = ref('')
const replyInput = ref<HTMLTextAreaElement>()

const commentMap = computed(() => new Map(comments.value.map(c => [c.id, c])))

const threads = computed<CommentThread[]>(() => {
  const byId = commentMap.value
  const rootOf = (c: Comment): string => {
    let cur: Comment | undefined = c
    const seen = new Set<string>()
    while (cur?.parentId && !seen.has(cur.id)) {
      seen.add(cur.id)
      const next = byId.get(cur.parentId)
      if (!next) break
      cur = next
    }
    return cur?.id ?? c.id
  }

  const map = new Map<string, CommentThread>()
  const result: CommentThread[] = []
  for (const c of comments.value) {
    if (!c.parentId || !byId.has(c.parentId)) {
      const thread: CommentThread = { root: c, replies: [] }
      map.set(c.id, thread)
      result.push(thread)
    }
  }
  for (const c of comments.value) {
    if (c.parentId && byId.has(c.parentId)) {
      const rootId = rootOf(c)
      const thread = map.get(rootId)
      if (thread && thread.root.id !== c.id) {
        thread.replies.push(c)
      }
    }
  }
  return result
})

const avatarPalette = [
  { bg: '#e3f3ec', fg: '#0e6a4b' },
  { bg: '#e5f0fa', fg: '#235a8c' },
  { bg: '#fef2dc', fg: '#9c5d12' },
  { bg: '#f1eaf9', fg: '#5e3d8f' },
  { bg: '#faeae6', fg: '#a1432c' },
  { bg: '#e6f4f4', fg: '#15676b' },
]

function avatarStyle(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  const pick = avatarPalette[hash % avatarPalette.length]
  return { backgroundColor: pick.bg, color: pick.fg }
}

function avatarChar(name: string) {
  return (name.trim()[0] || '友').toUpperCase()
}

const dayFmt = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' })
const timeFmt = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' })
const mdFmt = new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' })

function stamp(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const now = new Date()
  const targetDay = dayFmt.format(d)
  if (targetDay === dayFmt.format(now)) return `今天 ${timeFmt.format(d)}`
  const yesterday = new Date(now.getTime() - 86400000)
  if (targetDay === dayFmt.format(yesterday)) return `昨天 ${timeFmt.format(d)}`
  return mdFmt.format(d)
}

async function request<T>(url: string, payload?: object): Promise<T> {
  const res = await fetch(
    url,
    payload
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
      : { cache: 'no-store' },
  )
  if (!res.ok) throw new Error(res.status === 401 ? '登录已过期，请刷新页面重新登录。' : '请求失败，请稍后重试。')
  return res.json()
}

function failed(e: unknown) {
  error.value = e instanceof Error ? e.message : '连接失败，请重试。'
}

async function feed(append = false) {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams({ offset: String(append ? posts.value.length : 0) })
    if (filter.value !== '全部') params.set('category', filter.value)
    const page = await request<Post[]>(api + '?' + params)
    const all = append ? [...posts.value, ...page] : page
    posts.value = [...new Map(all.map(p => [p.id, p])).values()]
    more.value = page.length === 20
  } catch (e) {
    failed(e)
  } finally {
    loading.value = false
  }
}

async function changeFilter(value: typeof filter.value) {
  if (filter.value === value && posts.value.length) return
  filter.value = value
  posts.value = []
  more.value = false
  await feed()
}

async function loadComments() {
  if (!selected.value) return
  loading.value = true
  error.value = ''
  try {
    comments.value = await request<Comment[]>(api + '/' + selected.value.id + '/comments')
    selected.value.commentCount = comments.value.length
  } catch (e) {
    failed(e)
  } finally {
    loading.value = false
  }
}

function openPost(post: Post, pushHistory = true) {
  selected.value = post
  reply.value = ''
  parent.value = undefined
  comments.value = []
  if (pushHistory) {
    try {
      const url = new URL(window.location.href)
      url.searchParams.set('post', post.id)
      window.history.pushState(
        {
          ...window.history.state,
          hasPortalPrev: true,
          forumPostId: post.id,
        },
        '',
        url.toString(),
      )
    } catch {
      // ignore history errors
    }
  }
  void loadComments()
}

function openCompose() {
  error.value = ''
  if (filter.value !== '全部') category.value = filter.value
  compose.value?.showModal()
}

function closeCompose() {
  if (saving.value) return
  compose.value?.close()
}

async function sendPost() {
  if (saving.value || !nickname.value.trim() || !title.value.trim() || !body.value.trim()) return
  saving.value = true
  error.value = ''
  try {
    const post = await request<Post>(api, {
      author: nickname.value.trim(),
      title: title.value.trim(),
      body: body.value.trim(),
      category: category.value,
    })
    compose.value?.close()
    body.value = ''
    title.value = ''
    filter.value = '全部'
    const created: Post = { ...post, commentCount: 0 }
    posts.value = [created, ...posts.value.filter(p => p.id !== created.id)]
    openPost(created)
  } catch (e) {
    failed(e)
  } finally {
    saving.value = false
  }
}

async function respond(comment: Comment) {
  parent.value = comment
  await nextTick()
  replyInput.value?.focus()
}

async function sendComment() {
  if (!selected.value || saving.value || !nickname.value.trim() || !reply.value.trim()) return
  saving.value = true
  error.value = ''
  try {
    await request<Comment>(api + '/' + selected.value.id + '/comments', {
      author: nickname.value.trim(),
      body: reply.value.trim(),
      parentId: parent.value?.id ?? null,
    })
    reply.value = ''
    parent.value = undefined
    await loadComments()
  } catch (e) {
    failed(e)
  } finally {
    saving.value = false
  }
}

function onReplyKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    void sendComment()
  }
}

function syncPostFromUrl() {
  const postId = new URLSearchParams(window.location.search).get('post')
  if (!postId) {
    if (selected.value) {
      selected.value = undefined
      void feed()
    }
    return
  }
  const matched = posts.value.find(p => p.id === postId)
  if (matched && selected.value?.id !== matched.id) {
    openPost(matched, false)
  }
}

function back() {
  if (window.history.state?.hasPortalPrev && window.history.state?.forumPostId) {
    window.history.back()
    return
  }
  selected.value = undefined
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.has('post')) {
      url.searchParams.delete('post')
      window.history.replaceState({ ...window.history.state, forumPostId: undefined }, '', url.toString())
    }
  } catch {
    // ignore history errors
  }
  void feed()
}

onMounted(() => {
  window.addEventListener('popstate', syncPostFromUrl)
  void feed()
})
onUnmounted(() => {
  window.removeEventListener('popstate', syncPostFromUrl)
})
</script>

<template>
  <section class="forum">
    <header class="forum-banner">
      <h1>网旅论坛</h1>
      <button class="compose-btn" :disabled="loading || saving" @click="openCompose">
        <span class="plus" aria-hidden="true">＋</span>
        <span>发帖</span>
      </button>
    </header>

    <div v-if="!selected" class="forum-panel">
      <div class="toolbar">
        <nav class="tabs" aria-label="帖子分类">
          <button
            v-for="tab in (['全部', ...categories] as const)"
            :key="tab"
            class="tab-btn"
            :class="{ active: filter === tab }"
            :aria-pressed="filter === tab"
            :disabled="loading"
            @click="changeFilter(tab)"
          >
            {{ tab }}
          </button>
        </nav>
        <button class="icon-btn" :disabled="loading" @click="feed()" aria-label="刷新帖子">
          <svg class="ico" :class="{ spinning: loading }" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M16.2 10a6.2 6.2 0 1 1-1.6-4.15M16.2 3.8v3.1h-3.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>刷新</span>
        </button>
      </div>

      <div v-if="posts.length" class="feed-list">
        <article v-for="post in posts" :key="post.id" class="feed-item">
          <button class="post-card" :disabled="loading" @click="openPost(post)">
            <div class="post-head">
              <span class="badge" :class="post.category === '求问帖' ? 'badge-ask' : 'badge-exp'">
                {{ post.category }}
              </span>
              <h2 class="post-title">{{ post.title }}</h2>
            </div>
            <p class="post-excerpt">{{ post.body }}</p>
            <div class="post-meta">
              <div class="author-meta">
                <span class="avatar avatar-sm" :style="avatarStyle(post.author)">{{ avatarChar(post.author) }}</span>
                <span class="author-name">{{ post.author }}</span>
                <span class="dot" aria-hidden="true">·</span>
                <time class="time-text">{{ stamp(post.createdAt) }}</time>
              </div>
              <span class="reply-stat" :class="{ active: post.commentCount > 0 }">
                <svg class="ico-sm" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4.2 5.4A2.2 2.2 0 0 1 6.4 3.2h7.2a2.2 2.2 0 0 1 2.2 2.2v6a2.2 2.2 0 0 1-2.2 2.2H9.3L6 16.4v-2.8H6.4a2.2 2.2 0 0 1-2.2-2.2v-6Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                </svg>
                <span>{{ post.commentCount }}</span>
              </span>
            </div>
          </button>
        </article>
      </div>

      <div v-if="loading && !posts.length" class="state-box" role="status">加载中…</div>
      <div v-else-if="!posts.length && !error" class="state-box">暂无帖子，来发第一帖吧。</div>

      <div v-if="more" class="more-wrap">
        <button class="more-btn" :disabled="loading" @click="feed(true)">
          {{ loading ? '加载中…' : '加载更多' }}
        </button>
      </div>
    </div>

    <div v-else class="forum-panel detail-panel">
      <div class="detail-nav">
        <button class="back-btn" :disabled="loading || saving" @click="back">
          <svg class="ico" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 5 7.5 10l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>返回</span>
        </button>
      </div>

      <article class="post-detail">
        <div class="detail-head">
          <span class="badge" :class="selected.category === '求问帖' ? 'badge-ask' : 'badge-exp'">
            {{ selected.category }}
          </span>
          <h2 class="detail-title">{{ selected.title }}</h2>
        </div>

        <div class="detail-author">
          <span class="avatar avatar-md" :style="avatarStyle(selected.author)">{{ avatarChar(selected.author) }}</span>
          <div class="detail-author-info">
            <span class="author-name strong">{{ selected.author }}</span>
            <time class="time-text">{{ stamp(selected.createdAt) }}</time>
          </div>
        </div>

        <p class="detail-body">{{ selected.body }}</p>
      </article>

      <section class="comments-section" aria-label="评论区">
        <div class="comments-head">
          <div class="comments-title-wrap">
            <h3>评论</h3>
            <span class="count-pill">{{ comments.length }}</span>
          </div>
          <button class="icon-btn" :disabled="loading || saving" @click="loadComments" aria-label="刷新评论">
            <svg class="ico" :class="{ spinning: loading }" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16.2 10a6.2 6.2 0 1 1-1.6-4.15M16.2 3.8v3.1h-3.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>刷新</span>
          </button>
        </div>

        <div v-if="loading && !comments.length" class="state-box compact" role="status">加载中…</div>
        <div v-else-if="!comments.length && !error" class="state-box compact">暂无评论</div>

        <div v-else class="thread-list">
          <article v-for="thread in threads" :key="thread.root.id" class="thread-item">
            <div class="comment-row">
              <span class="avatar avatar-sm" :style="avatarStyle(thread.root.author)">{{ avatarChar(thread.root.author) }}</span>
              <div class="comment-main">
                <div class="comment-top">
                  <span class="author-name strong">{{ thread.root.author }}</span>
                  <span v-if="thread.root.author === selected.author" class="op-tag">楼主</span>
                  <time class="time-text">{{ stamp(thread.root.createdAt) }}</time>
                </div>
                <p class="comment-body">{{ thread.root.body }}</p>
                <div class="comment-actions">
                  <button type="button" class="reply-link" @click="respond(thread.root)">回复</button>
                </div>
              </div>
            </div>

            <div v-if="thread.replies.length" class="sub-replies">
              <div v-for="sub in thread.replies" :key="sub.id" class="sub-reply-row">
                <span class="avatar avatar-xs" :style="avatarStyle(sub.author)">{{ avatarChar(sub.author) }}</span>
                <div class="comment-main">
                  <div class="comment-top">
                    <span class="author-name strong">{{ sub.author }}</span>
                    <span v-if="sub.author === selected.author" class="op-tag">楼主</span>
                    <template v-if="sub.parentId && commentMap.get(sub.parentId)">
                      <span class="reply-arrow">回复</span>
                      <span class="reply-target">{{ commentMap.get(sub.parentId)?.author }}</span>
                    </template>
                    <time class="time-text">{{ stamp(sub.createdAt) }}</time>
                  </div>
                  <p class="comment-body">{{ sub.body }}</p>
                  <div class="comment-actions">
                    <button type="button" class="reply-link" @click="respond(sub)">回复</button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>

        <form class="composer" @submit.prevent="sendComment">
          <div v-if="parent" class="reply-chip">
            <span>回复 <strong>{{ parent.author }}</strong></span>
            <button type="button" class="chip-close" aria-label="取消回复" @click="parent = undefined">×</button>
          </div>
          <textarea
            ref="replyInput"
            v-model="reply"
            aria-label="评论内容"
            :placeholder="parent ? `回复 ${parent.author}…` : '写下评论…'"
            maxlength="1000"
            rows="3"
            required
            @keydown="onReplyKeydown"
          ></textarea>
          <div class="composer-bar">
            <div class="nick-box">
              <span class="avatar avatar-xs" :style="avatarStyle(nickname || '友')">{{ avatarChar(nickname || '友') }}</span>
              <input v-model="nickname" aria-label="评论昵称" placeholder="你的昵称" maxlength="24" required />
            </div>
            <button class="submit-btn" :disabled="saving || loading || !reply.trim() || !nickname.trim()">
              {{ saving ? '发送中…' : parent ? '发送回复' : '发表评论' }}
            </button>
          </div>
        </form>
      </section>
    </div>

    <p v-if="error && !compose?.open" class="error-bar" role="alert">{{ error }}</p>

    <dialog ref="compose" class="compose-dialog" aria-labelledby="compose-title" @cancel="saving && $event.preventDefault()" @click="e => { if (e.target === compose) closeCompose() }">
      <form class="dialog-form" @submit.prevent="sendPost">
        <header class="dialog-head">
          <h2 id="compose-title">发帖</h2>
          <button type="button" class="close-btn" :disabled="saving" aria-label="关闭" @click="closeCompose">×</button>
        </header>

        <div class="dialog-row">
          <div class="seg-group" role="radiogroup" aria-label="帖子类型">
            <button
              v-for="item in categories"
              :key="item"
              type="button"
              class="seg-btn"
              :class="{ active: category === item, ask: item === '求问帖' && category === item }"
              :aria-checked="category === item"
              role="radio"
              @click="category = item"
            >
              {{ item }}
            </button>
          </div>
          <input v-model="nickname" class="nick-input" aria-label="发帖昵称" placeholder="昵称" maxlength="24" required />
        </div>

        <input v-model="title" class="title-input" aria-label="标题" placeholder="标题" maxlength="80" required />
        <textarea v-model="body" class="body-input" aria-label="正文" placeholder="写下游玩经验、攻略或问题…" maxlength="5000" rows="6" required></textarea>

        <p v-if="error" class="error-inline" role="alert">{{ error }}</p>

        <footer class="dialog-foot">
          <button type="button" class="cancel-btn" :disabled="saving" @click="closeCompose">取消</button>
          <button class="submit-btn" :disabled="saving || !nickname.trim() || !title.trim() || !body.trim()">
            {{ saving ? '发布中…' : '发布' }}
          </button>
        </footer>
      </form>
    </dialog>
  </section>
</template>

<style scoped>
.forum {
  max-width: 960px;
  margin: 0 auto 24px;
  color: #122d24;
  font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.forum-banner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 26px 32px;
  min-height: 122px;
  border-radius: 16px 16px 0 0;
  color: #ffffff;
  background:
    linear-gradient(100deg, rgba(8, 50, 38, 0.9) 0%, rgba(16, 68, 52, 0.62) 56%, rgba(12, 42, 32, 0.45) 100%),
    url('/images/hero-river-boats.png') center 56% / cover no-repeat;
}

.forum-banner h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.2;
}

.compose-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  border-radius: 999px;
  padding: 9px 20px;
  background: #ffffff;
  color: #0b5d42;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(6, 36, 27, 0.22);
  transition: transform 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.compose-btn:hover:not(:disabled) {
  background: #f4faf7;
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(6, 36, 27, 0.28);
}

.compose-btn .plus {
  font-size: 15px;
  line-height: 1;
}

.forum-panel {
  background: #ffffff;
  border: 1px solid #dfeae4;
  border-top: 0;
  border-radius: 0 0 16px 16px;
  padding: 20px 28px 26px;
  box-shadow: 0 6px 24px rgba(15, 38, 31, 0.045);
}

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #edf3ef;
}

.tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: #f2f7f4;
  border-radius: 10px;
}

.tab-btn {
  border: 0;
  border-radius: 7px;
  padding: 6px 16px;
  background: transparent;
  color: #466157;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.tab-btn:hover:not(.active):not(:disabled) {
  color: #0b6447;
}

.tab-btn.active {
  background: #0b7352;
  color: #ffffff;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(11, 115, 82, 0.24);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid #e1ebe6;
  border-radius: 8px;
  padding: 6px 12px;
  background: #ffffff;
  color: #4a665c;
  font-size: 13px;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.icon-btn:hover:not(:disabled) {
  background: #f4f9f6;
  border-color: #c7dad0;
  color: #0b6447;
}

.ico {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.ico-sm {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.spinning {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Feed list */
.feed-list {
  display: flex;
  flex-direction: column;
}

.feed-item {
  border-bottom: 1px solid #edf3ef;
}

.feed-item:last-child {
  border-bottom: 0;
}

.post-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 18px 14px;
  margin: 2px -14px;
  width: calc(100% + 28px);
  border: 0;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  color: inherit;
  transition: background-color 0.15s ease;
}

.post-card:hover:not(:disabled) {
  background: #f6faf8;
}

.post-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.post-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 600;
  color: #0f261f;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-card:hover .post-title {
  color: #0b6b4c;
}

.post-excerpt {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #536a61;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 2px;
}

.author-meta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.author-name {
  font-size: 13px;
  color: #355046;
}

.author-name.strong {
  font-weight: 600;
  color: #163329;
}

.dot {
  color: #b4c5bd;
  font-size: 12px;
}

.time-text {
  font-size: 12.5px;
  color: #7c9289;
}

.reply-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  background: #f3f7f5;
  color: #6b8279;
  font-size: 12.5px;
  font-weight: 500;
}

.reply-stat.active {
  background: #ebf5f0;
  color: #156e4f;
}

/* Badges & Avatars */
.badge {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  padding: 4px 9px;
  border-radius: 6px;
}

.badge-exp {
  background: #e6f4ee;
  color: #0b7352;
}

.badge-ask {
  background: #fef2dc;
  color: #a85c0c;
}

.avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 600;
  user-select: none;
}

.avatar-xs {
  width: 22px;
  height: 22px;
  font-size: 11px;
}

.avatar-sm {
  width: 26px;
  height: 26px;
  font-size: 12px;
}

.avatar-md {
  width: 36px;
  height: 36px;
  font-size: 14px;
}

.op-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  background: #e6f4ee;
  color: #0b7352;
  line-height: 1.4;
}

/* State & Load more */
.state-box {
  padding: 48px 0;
  text-align: center;
  color: #728880;
  font-size: 14px;
}

.state-box.compact {
  padding: 28px 0;
}

.more-wrap {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

.more-btn {
  border: 1px solid #d5e4dc;
  border-radius: 999px;
  padding: 7px 24px;
  background: #f8fbf9;
  color: #215b48;
  font-size: 13.5px;
  font-weight: 500;
}

.more-btn:hover:not(:disabled) {
  background: #edf6f1;
  border-color: #b7d2c4;
}

/* Detail View */
.detail-panel {
  padding-top: 16px;
}

.detail-nav {
  padding-bottom: 14px;
  border-bottom: 1px solid #edf3ef;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  border-radius: 8px;
  padding: 6px 10px 6px 4px;
  background: transparent;
  color: #2b5c4b;
  font-size: 14px;
  font-weight: 500;
}

.back-btn:hover:not(:disabled) {
  background: #f2f7f4;
  color: #0b6b4c;
}

.post-detail {
  padding: 22px 4px 26px;
  border-bottom: 1px solid #edf3ef;
}

.detail-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.detail-title {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  color: #0f261f;
  line-height: 1.4;
}

.detail-author {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}

.detail-author-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-body {
  margin: 18px 0 0;
  font-size: 15px;
  line-height: 1.85;
  color: #223b33;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Comments */
.comments-section {
  padding-top: 20px;
}

.comments-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.comments-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.comments-head h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  color: #0f261f;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: #edf5f1;
  color: #0b7352;
  font-size: 12px;
  font-weight: 600;
}

.thread-list {
  display: flex;
  flex-direction: column;
}

.thread-item {
  padding: 16px 0;
  border-bottom: 1px solid #eef4f0;
}

.thread-item:last-child {
  border-bottom: 0;
}

.comment-row,
.sub-reply-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.comment-main {
  flex: 1;
  min-width: 0;
}

.comment-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  line-height: 1.4;
}

.reply-arrow {
  font-size: 12px;
  color: #849991;
}

.reply-target {
  font-size: 13px;
  font-weight: 500;
  color: #286953;
}

.comment-body {
  margin: 6px 0 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: #263f37;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comment-actions {
  margin-top: 4px;
}

.reply-link {
  border: 0;
  padding: 2px 0;
  background: transparent;
  color: #6b837a;
  font-size: 12.5px;
  font-weight: 500;
}

.reply-link:hover {
  color: #0b7352;
}

.sub-replies {
  margin: 10px 0 0 36px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #f6faf8;
  border-left: 2.5px solid #cde4d9;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Composer */
.composer {
  margin-top: 18px;
  padding: 14px;
  border-radius: 12px;
  background: #f8fbf9;
  border: 1px solid #dce8e2;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.composer:focus-within {
  border-color: #7ab99f;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(11, 115, 82, 0.08);
}

.reply-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 3px 8px 3px 10px;
  border-radius: 999px;
  background: #e6f4ee;
  color: #0e6347;
  font-size: 12.5px;
}

.chip-close {
  border: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(11, 115, 82, 0.12);
  color: #0e6347;
  font-size: 14px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.chip-close:hover {
  background: rgba(11, 115, 82, 0.22);
}

.composer textarea {
  width: 100%;
  border: 0;
  padding: 2px;
  background: transparent;
  color: #132e25;
  font-size: 14px;
  line-height: 1.65;
  resize: vertical;
  outline: none;
}

.composer textarea::placeholder {
  color: #8ba097;
}

.composer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid #e9f1ed;
}

.nick-box {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 6px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #d9e6df;
  width: min(200px, 55%);
}

.nick-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  color: #163329;
  font-size: 13px;
  outline: none;
}

.submit-btn {
  border: 0;
  border-radius: 999px;
  padding: 8px 20px;
  background: #0b7352;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.submit-btn:hover:not(:disabled) {
  background: #085d42;
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}

/* Error */
.error-bar {
  margin: 12px 0 0;
  padding: 10px 14px;
  border-radius: 10px;
  background: #fdf2f0;
  color: #a63426;
  font-size: 13.5px;
}

.error-inline {
  margin: 0;
  color: #a63426;
  font-size: 13px;
}

/* Compose Modal */
.compose-dialog {
  width: min(540px, 92vw);
  max-height: 88vh;
  margin: auto;
  padding: 0;
  border: 1px solid #d9e6df;
  border-radius: 16px;
  color: #122d24;
  background: #ffffff;
  box-shadow: 0 24px 60px rgba(8, 34, 25, 0.22);
}

.compose-dialog::backdrop {
  background: rgba(9, 32, 24, 0.45);
  backdrop-filter: blur(3px);
}

.dialog-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 24px 24px;
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dialog-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #0f261f;
}

.close-btn {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: #f2f7f4;
  color: #466157;
  font-size: 20px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover:not(:disabled) {
  background: #e4efe9;
  color: #0f261f;
}

.dialog-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.seg-group {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  background: #f2f7f4;
  gap: 4px;
  flex-shrink: 0;
}

.seg-btn {
  border: 0;
  border-radius: 7px;
  padding: 6px 14px;
  background: transparent;
  color: #4a665c;
  font-size: 13.5px;
  font-weight: 500;
}

.seg-btn.active {
  background: #0b7352;
  color: #ffffff;
  font-weight: 600;
}

.seg-btn.active.ask {
  background: #c77416;
}

.nick-input,
.title-input,
.body-input {
  width: 100%;
  border: 1px solid #d3e2da;
  border-radius: 10px;
  padding: 10px 13px;
  font-size: 14px;
  color: #122d24;
  background: #fbfdfb;
  outline: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.nick-input {
  flex: 1;
  padding: 8px 12px;
}

.title-input {
  font-size: 15px;
  font-weight: 500;
}

.body-input {
  line-height: 1.7;
  resize: vertical;
}

.nick-input:focus,
.title-input:focus,
.body-input:focus {
  border-color: #0b7352;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(11, 115, 82, 0.08);
}

.dialog-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

.cancel-btn {
  border: 0;
  border-radius: 999px;
  padding: 8px 18px;
  background: #f2f7f4;
  color: #466157;
  font-size: 13.5px;
  font-weight: 500;
}

.cancel-btn:hover:not(:disabled) {
  background: #e5efe9;
}
</style>
