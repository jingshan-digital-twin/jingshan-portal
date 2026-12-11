<script setup lang="ts">
import { getModuleMeta, usePortalStore } from '../store/usePortalStore'
import type { ModuleId } from '../types/portal'

const { state, switchModule } = usePortalStore()

interface ChannelTile {
  id: ModuleId
  color: string
  tint: string
}

const mainTiles: ChannelTile[] = [
  { id: 2, color: '#0b7352', tint: '#ebf6f1' },
  { id: 3, color: '#1b7a5e', tint: '#edf7f4' },
  { id: 4, color: '#c84b22', tint: '#fdf2ec' },
  { id: 5, color: '#26619c', tint: '#eef4fa' },
  { id: 6, color: '#3b6d7c', tint: '#eff5f7' },
  { id: 7, color: '#b57b1c', tint: '#fbf5e8' },
  { id: 8, color: '#78509a', tint: '#f5f0f9' },
  { id: 9, color: '#0d6b66', tint: '#ebf6f5' },
]

function isTileActive(id: ModuleId): boolean {
  return state.isStandalonePage && state.activeModule === id
}
</script>

<template>
  <nav class="top-channel-bar" aria-label="核心服务频道导航">
    <div class="container">
      <div class="kk-row-main">
        <button
          v-for="m in mainTiles"
          :key="m.id"
          :style="{ '--tile-color': m.color, '--tile-tint': m.tint }"
          type="button"
          class="kk-btn"
          :class="{ active: isTileActive(m.id) }"
          :aria-current="isTileActive(m.id) ? 'page' : undefined"
          @click="switchModule(m.id)"
        >
          <div class="kk-icon" aria-hidden="true">
            <svg v-if="m.id === 2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M5.5 6.8c3.3 2.5 3.3 7.9 0 10.4M18.5 6.8c-3.3 2.5-3.3 7.9 0 10.4" />
            </svg>
            <svg v-else-if="m.id === 3" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 20l6-11 4 6 3-4 5 9H3z" />
              <circle cx="17" cy="6" r="2" />
            </svg>
            <svg v-else-if="m.id === 4" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 11h18M5 11a7 7 0 0 0 14 0M8 6c0-1.5 1-2 1-3M12 6c0-1.5 1-2 1-3M16 6c0-1.5 1-2 1-3M7 20h10" />
            </svg>
            <svg v-else-if="m.id === 5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
            </svg>
            <svg v-else-if="m.id === 6" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="5" width="16" height="11" rx="3" />
              <path d="M4 11h16M7 19h2M15 19h2" />
            </svg>
            <svg v-else-if="m.id === 7" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <svg v-else-if="m.id === 8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M9 10h.01M15 10h.01M8.5 15a4 4 0 0 0 7 0" />
            </svg>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 10L12 5 2 10l10 5 10-5z" />
              <path d="M6 12v5c3 2 9 2 12 0v-5" />
            </svg>
          </div>
          <span class="kk-label">{{ getModuleMeta(m.id).channelName }}</span>
        </button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.top-channel-bar.home-channel-bar {
  background: transparent;
  padding: 6px 0 4px;
}
.home-channel-bar .container {
  width: 1280px;
  max-width: calc(100% - 40px);
}
.home-channel-bar .kk-row-main {
  gap: 12px;
}
.home-channel-bar .kk-btn {
  min-height: 108px;
  padding: 14px 8px;
  border-radius: 5px;
  background: #ffffff;
  border: 1px solid rgba(15, 38, 31, 0.08);
  box-shadow: 0 4px 14px rgba(10, 36, 28, 0.04);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease;
}
.home-channel-bar .kk-btn:hover {
  transform: translateY(-4px);
  border-color: rgba(11, 115, 82, 0.28);
  box-shadow: 0 12px 26px rgba(10, 36, 28, 0.09);
}
.home-channel-bar .kk-icon {
  width: 46px;
  height: 46px;
  border-radius: 10px;
}
.home-channel-bar .kk-icon svg {
  width: 24px;
  height: 24px;
}
.home-channel-bar .kk-btn .kk-label {
  margin-top: 10px;
  font-size: 14.5px;
  font-weight: 700;
  color: #102a22;
}
</style>
