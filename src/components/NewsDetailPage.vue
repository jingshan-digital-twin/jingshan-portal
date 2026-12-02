<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import news from '../data/news.json'
import { usePortalStore } from '../store/usePortalStore'

const props = defineProps<{ articleId: string }>()
const { switchModule, closeDetailPage } = usePortalStore()
const article = computed(() => news.find(item => item.id === props.articleId))
watchEffect(() => { document.title = (article.value?.title ?? '资讯未收录') + ' - 京山网球' })
</script>

<template>
  <main class="news-reader">
    <nav aria-label="当前位置">
      <button type="button" class="btn-ghost" @click="closeDetailPage">返回</button>
      <a href="./" @click.exact.prevent="switchModule(1)">首页</a>
      <span aria-hidden="true"> / </span>网球资讯
    </nav>
    <article v-if="article">
      <header>
        <h1>{{ article.title }}</h1>
        <p class="byline"><time :datetime="article.date">{{ article.date }}</time> · 来源：{{ article.source }}</p>
      </header>
      <div class="article-body">
        <p v-for="(paragraph, index) in article.paragraphs" :key="index">{{ paragraph }}</p>
      </div>
    </article>
    <article v-else><h1>这篇资讯尚未收录</h1></article>
  </main>
</template>

<style scoped>
.news-reader { max-width: 900px; margin: 28px auto 64px; }
.news-reader nav, .byline { color: var(--ink-2); font-size: 14px; }
.news-reader nav { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; }
.news-reader a { color: var(--primary); }
.news-reader article { background: #fff; padding: 44px 64px; border: 1px solid var(--line); }
.news-reader header { border-bottom: 1px solid var(--line); padding-bottom: 22px; }
.news-reader h1 { font-size: 30px; line-height: 1.45; }
.byline { margin-top: 12px; }
.article-body { margin-top: 24px; font-size: 17px; line-height: 1.95; overflow-wrap: anywhere; }
.article-body p + p { margin-top: 1em; }
</style>
