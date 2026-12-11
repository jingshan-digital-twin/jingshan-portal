<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { HERO_SLIDES } from '../mock/data'
import { usePortalStore } from '../store/usePortalStore'

const {
  state,
  switchModule,
  openActionModal,
  openHotelDetail,
} = usePortalStore()

const slideIndex = ref(0)
const paused = ref(false)
let timer: number | undefined

const currentSlide = computed(() => HERO_SLIDES[slideIndex.value] ?? HERO_SLIDES[0]!)

function restartTimer() {
  if (timer) window.clearInterval(timer)
  timer = window.setInterval(() => {
    if (!paused.value) nextSlide(false)
  }, 6000)
}

function nextSlide(reset = true) {
  slideIndex.value = (slideIndex.value + 1) % HERO_SLIDES.length
  if (reset) restartTimer()
}
function prevSlide() {
  slideIndex.value = (slideIndex.value - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
  restartTimer()
}
function selectSlide(index: number) {
  slideIndex.value = index
  restartTimer()
}

onMounted(() => {
  restartTimer()
})
onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})

function triggerSlideAction(action: (typeof HERO_SLIDES)[number]['primaryAction'] | (typeof HERO_SLIDES)[number]['secondaryAction']) {
  if ('moduleId' in action && action.moduleId !== undefined) {
    switchModule(action.moduleId, 'tab' in action ? { tab: action.tab } : undefined)
  } else if ('kind' in action && action.kind === 'video') {
    openActionModal({ type: 'video', title: '京山城市宣传片《遇见京山》', src: '/videos/meet-jingshan.mp4', duration: '07:19' })
  } else if ('kind' in action && action.kind === 'subsidy') {
    switchModule(5)
  } else if ('kind' in action && action.kind === 'hotel') {
    openHotelDetail(action.hotelId)
  } else if ('kind' in action && action.kind === 'stub') {
    openActionModal({ type: 'stub', code: state.ticketStubCode })
  }
}
</script>

<template>
  <section
    class="hero-carousel"
    :class="{ 'is-paused': paused }"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <!-- 通栏全幅背景叠化切换 -->
    <div class="hero-bg-stack" aria-hidden="true">
      <img
        v-for="(s, idx) in HERO_SLIDES"
        :key="s.id"
        class="hero-carousel-bg"
        :class="{ active: idx === slideIndex }"
        :src="s.image"
        :alt="s.titleHighlight"
      />
    </div>
    <div class="hero-carousel-scrim" aria-hidden="true" />

    <!-- 左右两侧悬浮切换按钮 -->
    <button type="button" class="hero-side-arrow hero-side-prev" title="上一热点" aria-label="上一热点" @click="prevSlide">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
    <button type="button" class="hero-side-arrow hero-side-next" title="下一热点" aria-label="下一热点" @click="nextSlide()">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>

    <div class="hero-carousel-inner">
      <!-- 左侧一体化主视觉文案与三列质感指标卡 -->
      <Transition name="hero-copy" mode="out-in">
        <div :key="currentSlide.id" class="hero-left">
          <h1 class="hero-main-title">
            <span class="hero-title-prefix">{{ currentSlide.titlePrefix }}</span>
            <em>{{ currentSlide.titleHighlight }}</em>
          </h1>

          <div class="hero-cta-row">
            <button type="button" class="hero-cta-primary" @click="triggerSlideAction(currentSlide.primaryAction)">
              <svg
                v-if="'kind' in currentSlide.primaryAction && currentSlide.primaryAction.kind === 'video'"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <svg
                v-else-if="'kind' in currentSlide.primaryAction && currentSlide.primaryAction.kind === 'subsidy'"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5z" />
                <path d="M9 21v-6h6v6" />
              </svg>
              <svg
                v-else-if="'kind' in currentSlide.primaryAction && currentSlide.primaryAction.kind === 'stub'"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7z" />
                <path d="M13 7v10" />
              </svg>
              <svg
                v-else
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M3 3v18h18" />
                <path d="M7 15l4-4 3 3 5-6" />
              </svg>
              <span>{{ currentSlide.primaryAction.label }}</span>
            </button>

            <button
              type="button"
              class="hero-cta-secondary"
              @click="triggerSlideAction(currentSlide.secondaryAction)"
            >
              <span>{{ currentSlide.secondaryAction.label }}</span>
              <svg class="hero-cta-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <!-- 三列精致磨砂指标卡（与标题及按钮形成均衡疏密层次） -->
          <div class="hero-stats-grid">
            <div v-for="st in currentSlide.stats" :key="st.label" class="hero-stat-tile">
              <span class="hero-stat-num">{{ st.num }}</span>
              <span class="hero-stat-lbl">{{ st.label }}</span>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 底部居中精致进度指示条 -->
      <div class="hero-indicators" role="group" aria-label="轮播图快速切换">
        <button
          v-for="(slide, index) in HERO_SLIDES"
          :key="slide.id"
          type="button"
          class="hero-dot"
          :class="{ active: index === slideIndex }"
          :aria-label="`切换到第 ${index + 1} 张：${slide.titlePrefix}${slide.titleHighlight}`"
          :aria-current="index === slideIndex ? 'true' : undefined"
          @click="selectSlide(index)"
        >
          <span class="hero-dot-track">
            <span v-if="index === slideIndex" :key="slideIndex" class="hero-dot-fill" />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-carousel {
  position: relative;
  width: 100%;
  margin: 0;
  min-height: clamp(432px, 32vw, 492px);
  border-radius: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #071e17;
}

.hero-carousel-bg {
  object-position: center 40%;
  filter: brightness(0.95) saturate(1.08) contrast(1.03);
  transform: scale(1.06);
  transition: opacity 0.8s ease, transform 6.8s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-carousel-bg.active {
  opacity: 1;
  transform: scale(1);
}

.hero-carousel-scrim {
  background:
    linear-gradient(
      102deg,
      rgba(5, 22, 17, 0.84) 0%,
      rgba(5, 22, 17, 0.56) 40%,
      rgba(5, 22, 17, 0.14) 70%,
      rgba(5, 22, 17, 0.06) 100%
    ),
    linear-gradient(
      180deg,
      rgba(5, 22, 17, 0.22) 0%,
      transparent 28%,
      transparent 64%,
      rgba(4, 17, 13, 0.68) 100%
    );
}

/* 左右两侧通透圆钮切换箭头 */
.hero-side-arrow {
  position: absolute;
  top: 46%;
  z-index: 5;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(6, 22, 17, 0.36);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.92);
  display: grid;
  place-items: center;
  box-shadow: 0 8px 24px rgba(4, 16, 12, 0.24);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.hero-side-arrow:hover {
  background: rgba(7, 32, 24, 0.72);
  border-color: rgba(243, 223, 159, 0.78);
  color: #f3df9f;
}

.hero-side-arrow:active {
  transform: translateY(-50%) scale(0.95);
}

.hero-side-prev {
  left: 18px;
}

.hero-side-next {
  right: 18px;
}

.hero-carousel-inner {
  width: 1280px;
  max-width: calc(100% - 40px);
  margin: 0 auto;
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 44px 0 88px;
}

.hero-left {
  flex: none;
  width: min(100%, 720px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  color: #ffffff;
}

.hero-main-title {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif;
  font-size: clamp(32px, 3vw, 46px);
  font-weight: 800;
  letter-spacing: 0.02em;
  line-height: 1.24;
  white-space: normal;
  color: #ffffff;
  text-shadow: 0 6px 28px rgba(3, 16, 12, 0.45);
  animation: none;
}

.hero-title-prefix {
  color: rgba(255, 255, 255, 0.96);
}

.hero-main-title em {
  font-style: normal;
  color: #f3df9f;
}

.hero-cta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 24px;
}

.hero-cta-primary,
.hero-cta-secondary {
  height: 45px;
  border-radius: 5px;
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.hero-cta-primary {
  padding: 0 24px;
  border: 1px solid rgba(255, 214, 192, 0.28);
  background: linear-gradient(135deg, #d65326 0%, #b53b14 100%);
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(173, 52, 15, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}

.hero-cta-primary:hover {
  transform: translateY(-2px);
  filter: brightness(1.06);
  box-shadow: 0 14px 28px rgba(173, 52, 15, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.hero-cta-secondary {
  padding: 0 22px;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background: rgba(7, 28, 21, 0.3);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #ffffff;
}

.hero-cta-secondary:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.78);
}

.hero-cta-arrow {
  transition: transform 0.2s ease;
}

.hero-cta-secondary:hover .hero-cta-arrow {
  transform: translateX(3px);
}

/* 三列独立磨砂质感指标卡（呼吸均衡） */
.hero-stats-grid {
  width: min(100%, 556px);
  margin-top: 30px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.hero-stat-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 15px 18px 14px;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(10, 34, 26, 0.44) 0%, rgba(6, 22, 17, 0.62) 100%);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 10px 26px rgba(4, 16, 12, 0.2);
  transition: border-color 0.22s ease, background-color 0.22s ease, transform 0.22s ease;
}

.hero-stat-tile:hover {
  border-color: rgba(243, 223, 159, 0.44);
  transform: translateY(-2px);
}

.hero-stat-num {
  font-size: 25px;
  font-weight: 800;
  color: #f4e2a8;
  line-height: 1.15;
  letter-spacing: 0.01em;
  text-shadow: 0 2px 10px rgba(4, 16, 12, 0.4);
}

.hero-stat-lbl {
  font-size: 12.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.86);
  letter-spacing: 0.03em;
  line-height: 1.35;
}

/* 底部居中细腻进度指示条（避开下方悬浮双卡重叠区） */
.hero-indicators {
  position: absolute;
  left: 50%;
  bottom: 54px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
}

.hero-dot {
  width: 24px;
  height: 20px;
  padding: 0;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-dot.active {
  width: 52px;
}

.hero-dot-track {
  position: relative;
  display: block;
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.32);
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.hero-dot:hover .hero-dot-track {
  background: rgba(255, 255, 255, 0.58);
}

.hero-dot-fill {
  position: absolute;
  inset: 0;
  background: #f3df9f;
  transform-origin: left center;
  animation: heroProgress 6s linear forwards;
}

.hero-carousel.is-paused .hero-dot-fill {
  animation-play-state: paused;
}

@keyframes heroProgress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.hero-copy-enter-active,
.hero-copy-leave-active {
  transition: opacity 0.34s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-copy-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.hero-copy-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .hero-carousel-bg,
  .hero-copy-enter-active,
  .hero-copy-leave-active,
  .hero-dot-fill {
    animation: none;
    transition: none;
  }
}

@media (max-width: 1400px) and (min-width: 701px) {
  .hero-carousel-inner {
    padding-left: 56px;
    padding-right: 56px;
  }
}

@media (max-width: 1024px) {
  .hero-carousel-inner {
    padding: 36px 56px 80px;
  }
}

@media (max-width: 700px) {
  .hero-carousel {
    min-height: 312px;
  }
  .hero-side-arrow {
    display: none;
  }
  .hero-carousel-inner {
    max-width: calc(100% - 28px);
    padding: 24px 0 42px;
  }
  .hero-main-title {
    font-size: 23px;
    line-height: 1.28;
  }
  .hero-cta-row {
    margin-top: 14px;
    gap: 8px;
  }
  .hero-cta-primary,
  .hero-cta-secondary {
    height: 38px;
    padding: 0 14px;
    font-size: 13px;
  }
  .hero-stats-grid {
    width: 100%;
    margin-top: 18px;
    gap: 8px;
  }
  .hero-stat-tile {
    padding: 10px 10px 9px;
    gap: 3px;
  }
  .hero-stat-num {
    font-size: 17px;
  }
  .hero-stat-lbl {
    font-size: 11px;
  }
  .hero-indicators {
    bottom: 12px;
  }
}
</style>
