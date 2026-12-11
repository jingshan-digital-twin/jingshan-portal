<script setup lang="ts">
import { useJourneyState, type JourneyMode } from '../store/journeyState'

const { openJourney } = useJourneyState()

const quickCards = [
  {
    key: 'events',
    journeyMode: 'match' as JourneyMode,
    title: '我要比赛',
    actionLabel: '报名 · 交通 · 住宿 · 游玩一站规划',
    accent: 'clay',
  },
  {
    key: 'courts',
    journeyMode: 'court' as JourneyMode,
    title: '我要订场',
    actionLabel: '订场 · 停车 · 住宿 · 吃玩一站规划',
    accent: 'emerald',
  },
] as const
</script>

<template>
  <nav class="quick-cards-wrap" aria-label="赛事与订场快捷入口">
    <button
      v-for="card in quickCards"
      :key="card.key"
      type="button"
      class="quick-card"
      :class="`quick-card--${card.accent}`"
      @click="openJourney(card.journeyMode)"
    >
      <!-- 极简球场几何暗纹（避免与上下大幅实景图产生视觉拥挤） -->
      <svg class="quick-card-motif" viewBox="0 0 260 110" fill="none" aria-hidden="true">
        <template v-if="card.key === 'events'">
          <circle cx="196" cy="55" r="76" stroke="currentColor" stroke-width="1" />
          <circle cx="196" cy="55" r="52" stroke="currentColor" stroke-width="1" stroke-dasharray="4 5" />
          <path d="M120 12C154 28 154 82 120 98" stroke="currentColor" stroke-width="1" />
          <path d="M236 12C206 32 206 78 236 98" stroke="currentColor" stroke-width="1" />
          <line x1="90" y1="55" x2="255" y2="55" stroke="currentColor" stroke-width="1" />
        </template>
        <template v-else>
          <rect x="108" y="14" width="138" height="82" stroke="currentColor" stroke-width="1" />
          <line x1="108" y1="28" x2="246" y2="28" stroke="currentColor" stroke-width="1" />
          <line x1="108" y1="82" x2="246" y2="82" stroke="currentColor" stroke-width="1" />
          <line x1="177" y1="14" x2="177" y2="96" stroke="currentColor" stroke-width="1.2" />
          <line x1="142" y1="28" x2="142" y2="82" stroke="currentColor" stroke-width="1" />
          <line x1="212" y1="28" x2="212" y2="82" stroke="currentColor" stroke-width="1" />
          <line x1="142" y1="55" x2="212" y2="55" stroke="currentColor" stroke-width="1" />
        </template>
      </svg>

      <div class="quick-card-content">
        <span class="quick-card-icon" aria-hidden="true">
          <svg
            v-if="card.key === 'events'"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M8 21h8" />
            <path d="M12 17v4" />
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
            <path d="M7 6H4v2a3 3 0 0 0 3 3" />
            <path d="M17 6h3v2a3 3 0 0 1-3 3" />
          </svg>
          <svg
            v-else
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="3" y1="15" x2="21" y2="15" />
            <line x1="7.5" y1="9" x2="7.5" y2="15" />
            <line x1="16.5" y1="9" x2="16.5" y2="15" />
          </svg>
        </span>

        <div class="quick-card-text">
          <strong class="quick-card-title">{{ card.title }}</strong>
          <span class="quick-card-sub">{{ card.actionLabel }}</span>
        </div>

        <span class="quick-card-arrow" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </button>
  </nav>
</template>

<style scoped>
.quick-cards-wrap {
  position: relative;
  z-index: 12;
  width: 1280px;
  max-width: calc(100% - 40px);
  margin: -42px auto 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.quick-card {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  min-height: 102px;
  padding: 0;
  border: 1px solid rgba(12, 42, 33, 0.08);
  border-radius: 5px;
  background: #ffffff;
  color: #0e261f;
  text-align: left;
  box-shadow: 0 18px 42px rgba(7, 34, 25, 0.1), 0 2px 6px rgba(7, 34, 25, 0.04);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.25s ease;
}

.quick-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  transition: opacity 0.25s ease;
}

.quick-card--clay::before {
  background: linear-gradient(90deg, #c84b22 0%, #e47b52 46%, rgba(200, 75, 34, 0.06) 100%);
}

.quick-card--emerald::before {
  background: linear-gradient(90deg, #0b7352 0%, #249b73 46%, rgba(11, 115, 82, 0.06) 100%);
}

.quick-card::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.72;
  transition: opacity 0.3s ease;
}

.quick-card--clay::after {
  background: radial-gradient(ellipse 60% 100% at 94% 50%, rgba(200, 75, 34, 0.065) 0%, transparent 72%);
}

.quick-card--emerald::after {
  background: radial-gradient(ellipse 60% 100% at 94% 50%, rgba(11, 115, 82, 0.065) 0%, transparent 72%);
}

.quick-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 24px 52px rgba(7, 34, 25, 0.14), 0 4px 12px rgba(7, 34, 25, 0.05);
}

.quick-card:hover::after {
  opacity: 1;
}

.quick-card--clay:hover {
  border-color: rgba(200, 75, 34, 0.32);
}

.quick-card--emerald:hover {
  border-color: rgba(11, 115, 82, 0.32);
}

.quick-card-motif {
  position: absolute;
  right: 26px;
  top: 50%;
  width: 248px;
  height: 104px;
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.12;
  transition: opacity 0.32s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.quick-card--clay .quick-card-motif {
  color: #b8421b;
}

.quick-card--emerald .quick-card-motif {
  color: #09684a;
}

.quick-card:hover .quick-card-motif {
  opacity: 0.22;
  transform: translate(-6px, -50%);
}

.quick-card-content {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 22px 28px;
}

.quick-card-icon {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  transition: background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
}

.quick-card--clay .quick-card-icon {
  background-color: #fdf2ec;
  border: 1px solid rgba(200, 75, 34, 0.22);
  color: #c2451c;
}

.quick-card--emerald .quick-card-icon {
  background-color: #ebf6f1;
  border: 1px solid rgba(11, 115, 82, 0.22);
  color: #0b6d4e;
}

.quick-card--clay:hover .quick-card-icon {
  background-color: #c84b22;
  border-color: #c84b22;
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(181, 59, 20, 0.28);
  transform: scale(1.04);
}

.quick-card--emerald:hover .quick-card-icon {
  background-color: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(7, 89, 63, 0.26);
  transform: scale(1.04);
}

.quick-card-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.quick-card-title {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: 0.04em;
  color: #0d251e;
}

.quick-card-sub {
  font-size: 13.5px;
  font-weight: 500;
  color: #546b63;
  letter-spacing: 0.02em;
  line-height: 1.45;
}

.quick-card-arrow {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: #f6f9f8;
  border: 1px solid rgba(15, 38, 31, 0.12);
  color: #16362c;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.22s ease, border-color 0.22s ease, color 0.22s ease, box-shadow 0.22s ease;
}

.quick-card--clay:hover .quick-card-arrow {
  background: #c84b22;
  border-color: #c84b22;
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(200, 75, 34, 0.28);
  transform: translateX(4px);
}

.quick-card--emerald:hover .quick-card-arrow {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(11, 115, 82, 0.26);
  transform: translateX(4px);
}

.quick-card:focus-visible {
  outline: 2px solid #0b7352;
  outline-offset: 2px;
}

@media (max-width: 900px) {
  .quick-cards-wrap {
    max-width: calc(100% - 32px);
    gap: 14px;
  }
  .quick-card-content {
    padding: 18px 20px;
    gap: 14px;
  }
  .quick-card-motif {
    right: 8px;
    width: 190px;
  }
}

@media (max-width: 700px) {
  .quick-cards-wrap {
    max-width: calc(100% - 24px);
    margin: 14px auto 0;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .quick-card {
    min-height: 82px;
  }
  .quick-card-content {
    padding: 15px 16px;
    gap: 12px;
  }
  .quick-card-icon {
    width: 44px;
    height: 44px;
  }
  .quick-card-title {
    font-size: 18px;
  }
  .quick-card-sub {
    font-size: 12.5px;
  }
  .quick-card-arrow {
    width: 34px;
    height: 34px;
  }
}
</style>
