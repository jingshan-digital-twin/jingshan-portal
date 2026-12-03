<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ title: string; photos: string[]; compact?: boolean }>()
const dialog = ref<HTMLDialogElement>()
const index = ref(0)
const viewing = ref(false)
let touchX = 0
let touchY = 0

function open(at: number) {
  viewing.value = true
  index.value = at
  dialog.value?.showModal()
}
function step(delta: number) {
  const count = props.photos.length
  if (count) index.value = (index.value + delta + count) % count
}
function startSwipe(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (touch) { touchX = touch.clientX; touchY = touch.clientY }
}
function endSwipe(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchX
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(touch.clientY - touchY)) step(dx < 0 ? 1 : -1)
}
watch(() => props.title, () => { dialog.value?.close(); index.value = 0 })
</script>

<template>
  <div v-if="photos.length" class="album" :class="{ compact }">
    <div class="preview" :class="{ single: compact || photos.length === 1, pair: !compact && photos.length === 2 }">
      <button v-for="(src, i) in photos.slice(0, compact ? 1 : 3)" :key="src" type="button" :aria-label="title + '，查看第 ' + (i + 1) + ' 张图片'" @click.prevent.stop="open(i)">
        <img :src="src" :alt="title" loading="lazy" />
        <span v-if="i === 0" class="count">{{ photos.length }} 张</span>
      </button>
    </div>
    <Teleport to="body">
      <dialog ref="dialog" @close="viewing = false" :aria-label="title + '相册'" @click.self="dialog?.close()" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
        <div v-if="viewing" class="viewer">
          <header><strong>{{ title }}</strong><span aria-live="polite">{{ index + 1 }} / {{ photos.length }}</span><button type="button" aria-label="关闭相册" @click="dialog?.close()">关闭</button></header>
          <div class="stage" @touchstart.passive="startSwipe" @touchend.passive="endSwipe">
            <img  :src="photos[index]" :alt="title + '，第 ' + (index + 1) + ' 张'" />
            <button v-if="photos.length > 1" type="button" class="prev" aria-label="上一张" @click="step(-1)">‹</button>
            <button v-if="photos.length > 1" type="button" class="next" aria-label="下一张" @click="step(1)">›</button>
          </div>
          <nav v-if="photos.length > 1" aria-label="相册缩略图">
            <button v-for="(src,i) in photos" :key="src" type="button" :aria-current="index === i" :aria-label="'第 ' + (i + 1) + ' 张'" @click="index = i"><img :src="src" alt="" loading="lazy" /></button>
          </nav>
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<style scoped>
.preview { display:grid; grid-template-columns:2fr 1fr; grid-auto-rows:1fr; gap:5px; height:clamp(210px,29vw,390px); overflow:hidden; border-radius:14px; }
.preview.single { grid-template-columns:1fr; }
.preview.pair { grid-template-columns:1fr 1fr; }
.preview button { position:relative; min-width:0; min-height:0; padding:0; border:0; background:#e3ebe6; cursor:zoom-in; }
.preview:not(.single):not(.pair) button:first-child { grid-row:span 2; }
.preview img, nav img { display:block; width:100%; height:100%; object-fit:cover; }
.count { position:absolute; bottom:8px; right:8px; padding:2px 8px; border-radius:12px; background:#14251dd9; color:white; font-size:12px; }
.compact .preview { width:112px; height:84px; border-radius:8px; }
dialog { inset:0; margin:auto; width:min(940px,96vw); max-width:96vw; max-height:95dvh; padding:0; border:0; border-radius:14px; background:#14211e; color:white; }
dialog::backdrop { background:#08100ed9; }
header, nav { display:flex; align-items:center; gap:12px; padding:12px 16px; }
header strong { flex:1; } header span { white-space:nowrap; }
.viewer button { border:0; border-radius:6px; color:white; background:#ffffff26; cursor:pointer; }
header button { padding:6px 12px; }
.stage { position:relative; height:min(60dvh,540px); background:#0c1412; touch-action:pan-y; }
.stage img { width:100%; height:100%; object-fit:contain; }
.stage button { position:absolute; top:50%; transform:translateY(-50%); width:44px; height:44px; font-size:30px; background:#14221dcc; }
.prev { left:8px; } .next { right:8px; }
nav { overflow-x:auto; } nav button { flex:0 0 66px; height:46px; padding:2px; } nav button[aria-current=true] { outline:2px solid #8de6b1; }
@media(max-width:600px) { .compact .preview { width:80px; height:60px; } }
</style>
