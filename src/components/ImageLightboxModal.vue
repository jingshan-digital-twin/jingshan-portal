<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'

export interface LightboxSlide {
  src: string
  title?: string
  caption?: string
}

const dialog = ref<HTMLDialogElement>()
const slides = ref<LightboxSlide[]>([])
const currentIndex = ref(0)

const currentSlide = computed(() => slides.value[currentIndex.value])
const hasMultiple = computed(() => slides.value.length > 1)

async function open(items: LightboxSlide | LightboxSlide[], startIndex = 0) {
  slides.value = Array.isArray(items) ? items : [items]
  currentIndex.value = Math.max(0, Math.min(startIndex, slides.value.length - 1))
  await nextTick()
  if (dialog.value && !dialog.value.open) {
    dialog.value.showModal()
  }
}

function close() {
  dialog.value?.close()
}

function prev() {
  if (!hasMultiple.value) return
  currentIndex.value = (currentIndex.value - 1 + slides.value.length) % slides.value.length
}

function next() {
  if (!hasMultiple.value) return
  currentIndex.value = (currentIndex.value + 1) % slides.value.length
}

function onKeydown(e: KeyboardEvent) {
  if (!dialog.value?.open) return
  if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}

defineExpose({ open, close })
</script>

<template>
  <dialog
    ref="dialog"
    class="img-lightbox"
    aria-label="高清大图预览"
    @click.self="close"
    @keydown="onKeydown"
  >
    <div v-if="currentSlide" class="img-lightbox-stage" @click.self="close">
      <div class="img-lightbox-topbar">
        <div class="img-lightbox-heading">
          <strong v-if="currentSlide.title">{{ currentSlide.title }}</strong>
          <span v-if="hasMultiple" class="img-lightbox-count">{{ currentIndex + 1 }} / {{ slides.length }}</span>
        </div>
        <button type="button" class="img-lightbox-exit" aria-label="退出查看大图" @click="close">
          <span>退出查看</span>
          <span class="img-lightbox-x" aria-hidden="true">×</span>
        </button>
      </div>

      <div class="img-lightbox-canvas" @click.self="close">
        <button
          v-if="hasMultiple"
          type="button"
          class="img-lightbox-nav img-lightbox-prev"
          aria-label="上一张"
          @click.stop="prev"
        >
          ‹
        </button>

        <img
          class="img-lightbox-img"
          :src="currentSlide.src"
          :alt="currentSlide.title || '大图预览'"
        />

        <button
          v-if="hasMultiple"
          type="button"
          class="img-lightbox-nav img-lightbox-next"
          aria-label="下一张"
          @click.stop="next"
        >
          ›
        </button>
      </div>

      <p v-if="currentSlide.caption" class="img-lightbox-caption">{{ currentSlide.caption }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.img-lightbox {
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  overflow: hidden;
}

.img-lightbox::backdrop {
  background: rgba(5, 16, 12, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.img-lightbox-stage {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 28px 24px;
  color: #ffffff;
}

.img-lightbox-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.img-lightbox-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.img-lightbox-heading strong {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.img-lightbox-count {
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.9);
}

.img-lightbox-exit {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px;
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  backdrop-filter: blur(8px);
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.img-lightbox-exit:hover {
  background: #ffffff;
  border-color: #ffffff;
  color: #0e261f;
}

.img-lightbox-x {
  font-size: 18px;
  line-height: 1;
}

.img-lightbox-canvas {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 56px;
}

.img-lightbox-img {
  max-width: min(90vw, 1080px);
  max-height: 78dvh;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.04);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

.img-lightbox-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(8, 24, 18, 0.56);
  color: #ffffff;
  font-size: 26px;
  line-height: 1;
  display: grid;
  place-items: center;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.img-lightbox-nav:hover {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.72);
}

.img-lightbox-prev {
  left: 6px;
}

.img-lightbox-next {
  right: 6px;
}

.img-lightbox-caption {
  margin: 0 auto;
  max-width: min(760px, 92vw);
  text-align: center;
  font-size: 13.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.86);
}

@media (max-width: 700px) {
  .img-lightbox-stage {
    padding: 14px 14px 18px;
  }
  .img-lightbox-canvas {
    padding: 12px 0;
  }
  .img-lightbox-img {
    max-width: 94vw;
    max-height: 76dvh;
  }
  .img-lightbox-nav {
    width: 36px;
    height: 36px;
    font-size: 22px;
  }
}
</style>
