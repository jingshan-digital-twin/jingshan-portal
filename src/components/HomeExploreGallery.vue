<script setup lang="ts">
import { usePortalStore } from '../store/usePortalStore'
import type { ModuleId } from '../types/portal'

interface SubLink {
  label: string
  module: ModuleId
  params?: Record<string, string>
}

interface ExploreColumn {
  char: string
  subtitle: string
  image: string
  objectPos: string
  offset: boolean
  defaultModule: ModuleId
  defaultParams?: Record<string, string>
  subLinks: SubLink[]
}

const { switchModule } = usePortalStore()

const exploreColumns: ExploreColumn[] = [
  {
    char: '学',
    subtitle: '学点啥',
    image: '/images/coach_2.jpg',
    objectPos: '42% 24%',
    offset: false,
    defaultModule: 9,
    defaultParams: { view: 'institutions' },
    subLinks: [
      { label: '湖北省网球学校', module: 9, params: { view: 'institutions' } },
      { label: '网球课程', module: 9, params: { view: 'courses' } },
    ],
  },
  {
    char: '训',
    subtitle: '怎么练',
    image: '/images/indoor_court.jpg',
    objectPos: '82% 54%',
    offset: true,
    defaultModule: 9,
    defaultParams: { view: 'courses' },
    subLinks: [
      { label: '课程培训', module: 9, params: { view: 'courses' } },
      { label: '私人陪练', module: 9, params: { view: 'partners' } },
    ],
  },
  {
    char: '赛',
    subtitle: '打啥赛',
    image: '/images/tournament_1.jpg',
    objectPos: '36% 44%',
    offset: false,
    defaultModule: 2,
    defaultParams: { tab: 'events' },
    subLinks: [
      { label: '赛事信息', module: 2, params: { tab: 'events' } },
      { label: '同城约球', module: 2, params: { tab: 'matchmaking' } },
      { label: '场地预约', module: 2, params: { tab: 'courts' } },
    ],
  },
  {
    char: '旅',
    subtitle: '住哪吃啥怎么去',
    image: '/images/hotspring.jpg',
    objectPos: '46% 62%',
    offset: true,
    defaultModule: 5,
    subLinks: [
      { label: '住 · 酒店民宿', module: 5 },
      { label: '吃 · 地道美食', module: 4 },
      { label: '行 · 交通出行', module: 6 },
    ],
  },
  {
    char: '玩',
    subtitle: '去哪玩',
    image: '/images/scenic.jpg',
    objectPos: '50% 68%',
    offset: false,
    defaultModule: 3,
    subLinks: [
      { label: '游 · 景区打卡', module: 3 },
      { label: '购 · 京山好物', module: 7 },
      { label: '娱 · 休闲娱乐', module: 8 },
    ],
  },
]
</script>

<template>
  <section class="explore-section" aria-label="学训赛旅玩分类导览">
    <div class="explore-panels">
      <article
        v-for="col in exploreColumns"
        :key="col.char"
        class="explore-panel"
        :class="{ 'explore-panel--offset': col.offset }"
      >
        <img
          class="explore-photo"
          :src="col.image"
          :style="{ objectPosition: col.objectPos }"
          alt=""
        />
        <div class="explore-scrim" aria-hidden="true" />
        <div class="explore-frame" aria-hidden="true" />

        <button
          type="button"
          class="explore-trigger"
          :aria-label="`${col.char} — ${col.subtitle}`"
          @click="switchModule(col.defaultModule, col.defaultParams)"
        >
          <div class="explore-head">
            <span class="explore-char-box">
              <span class="explore-char">{{ col.char }}</span>
            </span>
            <span class="explore-rule" aria-hidden="true" />
            <span class="explore-sub">{{ col.subtitle }}</span>
          </div>
        </button>

        <div class="explore-sub-dock" role="group" :aria-label="`${col.char}分类直达`">
          <button
            v-for="(link, idx) in col.subLinks"
            :key="link.label"
            type="button"
            class="explore-sub-btn"
            :style="{ '--row-delay': `${idx * 50}ms` }"
            @click.stop="switchModule(link.module, link.params)"
          >
            <span class="explore-sub-label">{{ link.label }}</span>
            <span class="explore-sub-arrow" aria-hidden="true">→</span>
          </button>
        </div>

        <span class="explore-bottom-glow" aria-hidden="true" />
      </article>
    </div>
  </section>
</template>

<style scoped>
.explore-section {
  width: 1280px;
  max-width: calc(100% - 40px);
  margin: 34px auto 26px;
}

/* 五折屏风式错落画幅：打破僵硬单块矩形墙，保留简洁克制的对称建筑韵律 */
.explore-panels {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  width: 100%;
}

.explore-panel {
  position: relative;
  isolation: isolate;
  flex: 1 1 0%;
  min-width: 0;
  height: clamp(416px, 30vw, 466px);
  border-radius: 5px;
  overflow: hidden;
  background: #0b221b;
  color: #ffffff;
  box-shadow: 0 14px 36px rgba(8, 32, 24, 0.12), 0 2px 6px rgba(8, 32, 24, 0.05);
  transition:
    flex 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.38s ease,
    filter 0.38s ease;
}

.explore-panel--offset {
  margin-top: 22px;
}

.explore-panel:hover,
.explore-panel:focus-within {
  flex: 1.52 1 0%;
  box-shadow: 0 24px 52px rgba(6, 28, 21, 0.22), 0 4px 12px rgba(6, 28, 21, 0.08);
}

.explore-panels:hover .explore-panel:not(:hover):not(:focus-within) {
  filter: brightness(0.86) saturate(0.88);
}

.explore-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -3;
  filter: saturate(1.06) brightness(0.97) contrast(1.03);
  transition: transform 0.78s cubic-bezier(0.22, 1, 0.36, 1), filter 0.42s ease;
}

.explore-panel:hover .explore-photo,
.explore-panel:focus-within .explore-photo {
  transform: scale(1.06);
  filter: saturate(1.12) brightness(0.95) contrast(1.05);
}

/* 上部通透明媚展现画面，下三分之一深翠墨色渐变稳稳托住印章与标题 */
.explore-scrim {
  position: absolute;
  inset: 0;
  z-index: -2;
  background: linear-gradient(
    180deg,
    rgba(6, 22, 17, 0.05) 0%,
    rgba(6, 22, 17, 0.1) 42%,
    rgba(5, 20, 15, 0.72) 78%,
    rgba(4, 16, 12, 0.92) 100%
  );
  transition: background 0.38s ease;
}

.explore-panel:hover .explore-scrim,
.explore-panel:focus-within .explore-scrim {
  background: linear-gradient(
    180deg,
    rgba(5, 20, 15, 0.48) 0%,
    rgba(5, 20, 15, 0.56) 48%,
    rgba(4, 16, 12, 0.9) 100%
  );
}

/* 细线内框：东方画卷装裱秩序感 */
.explore-frame {
  position: absolute;
  inset: 10px;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 2px;
  pointer-events: none;
  transition: border-color 0.35s ease;
}

.explore-panel:hover .explore-frame,
.explore-panel:focus-within .explore-frame {
  border-color: rgba(243, 223, 159, 0.44);
}

.explore-trigger {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  padding: 0;
}

.explore-head {
  position: absolute;
  left: 16px;
  right: 16px;
  top: calc(100% - 146px);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: top 0.46s cubic-bezier(0.22, 1, 0.36, 1);
}

.explore-panel:hover .explore-head,
.explore-panel:focus-within .explore-head {
  top: 38px;
}

.explore-char-box {
  position: relative;
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.78);
  background: rgba(6, 24, 18, 0.44);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
  transition: border-color 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease;
}

.explore-char-box::after {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(243, 223, 159, 0.38);
  pointer-events: none;
  transition: border-color 0.3s ease;
}

.explore-panel:hover .explore-char-box,
.explore-panel:focus-within .explore-char-box {
  border-color: #f3df9f;
  background: rgba(11, 115, 82, 0.46);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.32);
}

.explore-panel:hover .explore-char-box::after,
.explore-panel:focus-within .explore-char-box::after {
  border-color: rgba(243, 223, 159, 0.78);
}

.explore-char {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

.explore-rule {
  display: block;
  width: 24px;
  height: 1px;
  margin: 13px 0 10px;
  background: linear-gradient(90deg, transparent, #f3df9f 50%, transparent);
  transition: width 0.32s ease;
}

.explore-panel:hover .explore-rule,
.explore-panel:focus-within .explore-rule {
  width: 38px;
}

.explore-sub {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.96);
  text-align: center;
  text-shadow: 0 2px 14px rgba(3, 14, 10, 0.85), 0 1px 3px rgba(0, 0, 0, 0.72);
  transition: color 0.25s ease;
}

.explore-panel:hover .explore-sub,
.explore-panel:focus-within .explore-sub {
  color: rgba(243, 223, 159, 0.96);
}

/* 悬停后在印章下方垂直居中优雅浮现的通透玻璃直达菜单 */
.explore-sub-dock {
  position: absolute;
  left: 22px;
  right: 22px;
  top: 152px;
  bottom: 36px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  pointer-events: none;
}

.explore-sub-btn {
  width: 100%;
  min-height: 45px;
  padding: 0 16px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 4px;
  background: rgba(6, 24, 18, 0.56);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  box-shadow: 0 8px 20px rgba(4, 16, 12, 0.26);
  opacity: 0;
  transform: translateY(14px);
  pointer-events: none;
  transition:
    opacity 0.28s ease var(--row-delay, 0ms),
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1) var(--row-delay, 0ms),
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.explore-panel:hover .explore-sub-btn,
.explore-panel:focus-within .explore-sub-btn {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.explore-sub-arrow {
  font-size: 15px;
  font-weight: 600;
  color: #f3df9f;
  transition: transform 0.2s ease, color 0.2s ease;
}

.explore-sub-btn:hover {
  background: rgba(255, 255, 255, 0.96);
  border-color: #f3df9f;
  color: #0b261e;
}

.explore-sub-btn:hover .explore-sub-arrow {
  color: #0b7352;
  transform: translateX(4px);
}

.explore-bottom-glow {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.5px;
  z-index: 5;
  background: linear-gradient(90deg, transparent, #f3df9f 50%, transparent);
  opacity: 0;
  transition: opacity 0.32s ease;
  pointer-events: none;
}

.explore-panel:hover .explore-bottom-glow,
.explore-panel:focus-within .explore-bottom-glow {
  opacity: 1;
}

.explore-trigger:focus-visible,
.explore-sub-btn:focus-visible {
  outline: 2px solid #f3df9f;
  outline-offset: -3px;
}

@media (prefers-reduced-motion: reduce) {
  .explore-panel,
  .explore-photo,
  .explore-head,
  .explore-sub-btn {
    transition: none;
  }
}

@media (max-width: 1024px) {
  .explore-section {
    max-width: calc(100% - 32px);
    margin: 24px auto 20px;
  }
  .explore-panels {
    gap: 10px;
  }
  .explore-panel {
    height: 368px;
  }
  .explore-panel--offset {
    margin-top: 14px;
  }
  .explore-sub-dock {
    top: 146px;
    bottom: 24px;
    gap: 9px;
  }
}

@media (max-width: 700px) {
  .explore-section {
    max-width: calc(100% - 24px);
    margin: 16px auto 16px;
  }
  .explore-panels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .explore-panels:hover .explore-panel:not(:hover):not(:focus-within) {
    filter: none;
  }
  .explore-panel,
  .explore-panel:hover,
  .explore-panel:focus-within {
    flex: none;
    height: 264px;
    margin-top: 0;
  }
  .explore-panel:last-child,
  .explore-panel:last-child:hover,
  .explore-panel:last-child:focus-within {
    grid-column: 1 / -1;
    height: 196px;
  }
  .explore-frame {
    inset: 6px;
  }
  .explore-head,
  .explore-panel:hover .explore-head,
  .explore-panel:focus-within .explore-head {
    top: 18px;
    left: 10px;
    right: 10px;
  }
  .explore-char-box {
    width: 44px;
    height: 44px;
  }
  .explore-char {
    font-size: 22px;
  }
  .explore-rule {
    margin: 7px 0 5px;
  }
  .explore-sub {
    font-size: 13px;
    letter-spacing: 0.08em;
  }
  .explore-sub-dock {
    top: auto;
    left: 10px;
    right: 10px;
    bottom: 14px;
    justify-content: flex-end;
    gap: 6px;
    pointer-events: none;
  }
  .explore-panel:last-child .explore-sub-dock {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .explore-sub-btn {
    min-height: 32px;
    padding: 0 10px;
    font-size: 12px;
    letter-spacing: 0.02em;
    white-space: nowrap;
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }
  .explore-panel:last-child .explore-sub-btn {
    padding: 0 8px;
    font-size: 11.5px;
  }
}
</style>
