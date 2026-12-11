<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  buildRecommendCards,
  getPartnerTabTotal,
  RECOMMEND_TABS,
  type RecommendCard,
  type RecommendTabKey,
} from '../data/homeRecommendData'
import { entertainmentDetail } from '../data/visitorDetail'
import { usePortalStore } from '../store/usePortalStore'
import HomeRecommendPersonCard from './HomeRecommendPersonCard.vue'
import HomeRecommendPersonModal from './HomeRecommendPersonModal.vue'
import ImageLightboxModal from './ImageLightboxModal.vue'

const {
  state,
  navigateToModulePage,
  openDetailPage,
  openHotelDetail,
  openTourSpotDetail,
  openVenueDetail,
  openCinemaDetail,
  openPhoto,
} = usePortalStore()

const activeTab = ref<RecommendTabKey>('courts')
const expandedTabs = ref<Record<string, boolean>>({})
const personModal = ref<InstanceType<typeof HomeRecommendPersonModal>>()
const lightbox = ref<InstanceType<typeof ImageLightboxModal>>()

const currentTabMeta = computed(
  () => RECOMMEND_TABS.find((t) => t.key === activeTab.value) ?? RECOMMEND_TABS[0]!,
)

const isDriverTab = computed(() => activeTab.value === 'drivers')
const isExpanded = computed(() => Boolean(expandedTabs.value[activeTab.value]))
const partnerTotal = computed(() => getPartnerTabTotal(activeTab.value))

const cards = computed(() =>
  buildRecommendCards(activeTab.value, state.courts, isExpanded.value),
)

function previewCardImage(card: RecommendCard) {
  if (!card.photo) return
  if (card.action.kind === 'person') {
    const p = card.action.person
    const items = [{ src: card.photo, title: card.title, caption: card.subtitle }]
    if (p.detailImages?.length) {
      p.detailImages.forEach((img, idx) => items.push({ src: img, title: `${p.name} · 服务风采 ${idx + 1}`, caption: p.summary }))
    }
    if (p.douyinQrImage) {
      items.push({ src: p.douyinQrImage, title: `${p.name} · 抖音主页`, caption: p.summary })
    }
    lightbox.value?.open(items, 0)
    return
  }
  lightbox.value?.open({ src: card.photo, title: card.title, caption: card.subtitle })
}

function selectTab(key: RecommendTabKey) {
  activeTab.value = key
}

function toggleExpand() {
  expandedTabs.value[activeTab.value] = !expandedTabs.value[activeTab.value]
}

function openCard(card: RecommendCard) {
  const { action } = card
  switch (action.kind) {
    case 'restaurant':
      openDetailPage({ kind: 'restaurant', restaurantId: action.entry.id })
      break
    case 'hotel':
      openHotelDetail(action.hotelId)
      break
    case 'spot':
      openTourSpotDetail(action.spot)
      break
    case 'entertainment':
      if (action.item.id === 'ent-6') openCinemaDetail()
      else if (action.item.resourceId) openDetailPage({ kind: 'resource', resourceId: action.item.resourceId })
      else openPhoto(entertainmentDetail(action.item))
      break
    case 'venue':
      openVenueDetail(action.venueId)
      break
    case 'person':
      personModal.value?.open(action.person)
      break
  }
}

function openMore() {
  const meta = currentTabMeta.value
  if (meta.moreModule) {
    navigateToModulePage(meta.moreModule, meta.moreParams)
  }
}
</script>

<template>
  <section class="home-rec-section" aria-labelledby="home-rec-heading">
    <!-- 柔和山水浅翠背景弧 -->
    <div class="home-rec-wave" aria-hidden="true">
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path
          d="M0,165 C280,120 470,22 720,22 C970,22 1160,120 1440,165 L1440,200 L0,200 Z"
          fill="currentColor"
        />
      </svg>
    </div>

    <div class="home-rec-inner">
      <header class="home-rec-header">
        <h2 id="home-rec-heading" class="home-rec-title">京网推荐</h2>
        <div class="home-rec-ornament" aria-hidden="true">
          <svg viewBox="0 0 180 34" fill="none">
            <line x1="22" y1="8" x2="80" y2="8" stroke="#0b7352" stroke-opacity="0.32" stroke-width="1.2" />
            <rect x="86" y="4" width="8" height="8" transform="rotate(45 90 8)" stroke="#0b7352" stroke-width="1.3" fill="#ffffff" />
            <line x1="100" y1="8" x2="158" y2="8" stroke="#0b7352" stroke-opacity="0.32" stroke-width="1.2" />
            <path
              d="M36 28 C54 16, 68 18, 82 26 C94 17, 110 14, 128 24 C135 28, 142 27, 148 25"
              stroke="#0b7352"
              stroke-opacity="0.58"
              stroke-width="1.5"
              stroke-linecap="round"
            />
            <path
              d="M54 30 C72 21, 90 22, 108 29 C118 24, 128 24, 136 28"
              stroke="#c9a55b"
              stroke-opacity="0.72"
              stroke-width="1.2"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <div class="home-rec-tabs" role="tablist" aria-label="京网推荐分类">
          <button
            v-for="tab in RECOMMEND_TABS"
            :key="tab.key"
            type="button"
            role="tab"
            class="home-rec-tab"
            :class="{ active: activeTab === tab.key }"
            :aria-selected="activeTab === tab.key"
            @click="selectTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>
      </header>

      <Transition name="rec-fade" mode="out-in">
        <div
          :key="activeTab"
          class="home-rec-grid"
          :class="{ 'home-rec-grid--drivers': activeTab === 'drivers' }"
          role="tabpanel"
        >
          <template v-if="isDriverTab">
            <HomeRecommendPersonCard
              v-for="card in cards"
              :key="card.id"
              :card="card"
              @select="openCard"
            />
          </template>

          <template v-else>
            <article
              v-for="card in cards"
              :key="card.id"
              class="rec-card"
              role="button"
              tabindex="0"
              @click="openCard(card)"
              @keyup.enter="openCard(card)"
            >
              <div class="rec-card-media" :class="{ 'rec-card-media--portrait': card.isPortrait }">
                <img v-if="card.photo" :src="card.photo" :alt="card.title" loading="lazy" />
                <div v-else class="rec-card-monogram" aria-hidden="true">{{ card.title[0] }}</div>
                <div class="rec-media-scrim" aria-hidden="true" />
                <span class="rec-tag-pill">{{ card.tag }}</span>
                <button
                  v-if="card.photo"
                  type="button"
                  class="rec-zoom-btn"
                  title="查看大图"
                  :aria-label="`查看${card.title}高清大图`"
                  @click.stop="previewCardImage(card)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                    <path d="M11 8v6M8 11h6" />
                  </svg>
                </button>
                <span v-if="card.meta" class="rec-meta-text">{{ card.meta }}</span>
              </div>
              <div class="rec-card-body">
                <h3 class="rec-card-title" :title="card.title">{{ card.title }}</h3>
                <p class="rec-card-sub" :title="card.subtitle">{{ card.subtitle }}</p>
              </div>
            </article>
          </template>
        </div>
      </Transition>

      <div class="home-rec-footer">
        <button
          v-if="partnerTotal > 8"
          type="button"
          class="home-rec-more"
          @click="toggleExpand"
        >
          <span>{{ isExpanded ? '收起部分名单' : `展开全部 ${partnerTotal} 位${currentTabMeta.label}` }}</span>
          <span class="home-rec-more-arrow" aria-hidden="true">{{ isExpanded ? '↑' : '↓' }}</span>
        </button>

        <button
          v-else-if="currentTabMeta.moreModule"
          type="button"
          class="home-rec-more"
          @click="openMore"
        >
          <span>{{ currentTabMeta.moreLabel }}</span>
          <span class="home-rec-more-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </div>

    <HomeRecommendPersonModal ref="personModal" />
    <ImageLightboxModal ref="lightbox" />
  </section>
</template>

<style scoped>
.home-rec-section {
  position: relative;
  width: 100%;
  padding: 52px 0 64px;
  overflow: hidden;
  background: linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.78) 18%, #ffffff 42%, #f6f8f6 100%);
}

.home-rec-wave {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 190px;
  color: rgba(11, 115, 82, 0.048);
  pointer-events: none;
}

.home-rec-wave svg {
  display: block;
  width: 100%;
  height: 100%;
}

.home-rec-inner {
  position: relative;
  z-index: 1;
  width: 1280px;
  max-width: calc(100% - 40px);
  margin: 0 auto;
}

.home-rec-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 32px;
}

.home-rec-title {
  margin: 0;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #0e261f;
  line-height: 1.25;
}

.home-rec-ornament {
  width: 180px;
  height: 34px;
  margin-top: 8px;
}

.home-rec-ornament svg {
  width: 100%;
  height: 100%;
  display: block;
}

.home-rec-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 30px;
  margin-top: 24px;
  max-width: 100%;
}

.home-rec-tab {
  position: relative;
  padding: 6px 4px 12px;
  border: 0;
  background: transparent;
  font-size: 16.5px;
  font-weight: 500;
  color: #5b7169;
  letter-spacing: 0.03em;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.home-rec-tab::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 26px;
  height: 3px;
  border-radius: 2px;
  background: #0b7352;
  transform: translateX(-50%) scaleX(0);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.home-rec-tab:hover {
  color: #0e261f;
}

.home-rec-tab.active {
  color: #0e261f;
  font-weight: 800;
}

.home-rec-tab.active::after {
  transform: translateX(-50%) scaleX(1);
}

.home-rec-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.home-rec-grid--drivers {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.rec-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid rgba(15, 38, 31, 0.08);
  border-radius: 5px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(10, 36, 28, 0.05);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.22s ease;
}

.rec-card:hover {
  transform: translateY(-4px);
  border-color: rgba(11, 115, 82, 0.28);
  box-shadow: 0 16px 34px rgba(10, 36, 28, 0.11);
}

.rec-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #e6eee9;
}

.rec-card-media--portrait {
  aspect-ratio: 4 / 3;
}

.rec-card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.rec-card-media--portrait img {
  object-position: center 20%;
}

.rec-zoom-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(7, 26, 20, 0.56);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  display: grid;
  place-items: center;
  opacity: 0.84;
  transition: opacity 0.18s ease, background-color 0.18s ease, transform 0.18s ease, border-color 0.18s ease;
}

.rec-card:hover .rec-zoom-btn {
  opacity: 1;
}

.rec-zoom-btn:hover {
  background: #0b7352;
  border-color: #f3df9f;
  transform: scale(1.08);
}

.rec-card:hover .rec-card-media img {
  transform: scale(1.06);
}

.rec-card-monogram {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #e7f3ed 0%, #d4e8de 100%);
  color: #0b6d4e;
  font-size: 40px;
  font-weight: 800;
}

.rec-media-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(6, 22, 17, 0.14) 0%, transparent 38%, rgba(6, 22, 17, 0.62) 100%);
  pointer-events: none;
}

.rec-card-media--portrait .rec-media-scrim {
  background: linear-gradient(180deg, rgba(6, 22, 17, 0.16) 0%, transparent 40%, rgba(6, 22, 17, 0.08) 100%);
}

.rec-tag-pill {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(7, 26, 20, 0.64);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.rec-meta-text {
  position: absolute;
  right: 12px;
  bottom: 9px;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.72);
  font-variant-numeric: tabular-nums;
}

.rec-card-body {
  padding: 15px 16px 17px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.rec-card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #0f261f;
  line-height: 1.35;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: color 0.18s ease;
}

.rec-card:hover .rec-card-title {
  color: #0b7352;
}

.rec-card-sub {
  margin: 0;
  font-size: 13px;
  color: #677d75;
  line-height: 1.45;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.home-rec-footer {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.home-rec-more {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 26px;
  border: 1px solid rgba(11, 115, 82, 0.28);
  border-radius: 999px;
  background: #ffffff;
  color: #0a6347;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.03em;
  box-shadow: 0 4px 12px rgba(10, 36, 28, 0.04);
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}

.home-rec-more:hover {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(11, 115, 82, 0.22);
}

.home-rec-more-arrow {
  transition: transform 0.2s ease;
}

.home-rec-more:hover .home-rec-more-arrow {
  transform: translateX(3px);
}

.rec-card:focus-visible,
.home-rec-tab:focus-visible,
.home-rec-more:focus-visible {
  outline: 2px solid #0b7352;
  outline-offset: 2px;
}

.rec-fade-enter-active,
.rec-fade-leave-active {
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.rec-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.rec-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 1120px) {
  .home-rec-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .home-rec-grid--drivers {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  .home-rec-section {
    padding: 36px 0 44px;
  }
  .home-rec-inner {
    max-width: calc(100% - 24px);
  }
  .home-rec-title {
    font-size: 24px;
  }
  .home-rec-tabs {
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    width: 100%;
    gap: 20px;
    padding: 0 4px 4px;
    scrollbar-width: none;
  }
  .home-rec-tabs::-webkit-scrollbar {
    display: none;
  }
  .home-rec-tab {
    font-size: 15px;
    flex: none;
  }
  .home-rec-grid,
  .home-rec-grid--drivers {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .rec-card-body {
    padding: 11px 12px 13px;
    gap: 4px;
  }
  .rec-card-title {
    font-size: 14.5px;
  }
  .rec-card-sub {
    font-size: 12px;
  }
}

@media (max-width: 520px) {
  .home-rec-grid--drivers {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
