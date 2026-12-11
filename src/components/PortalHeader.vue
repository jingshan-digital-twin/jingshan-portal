<script setup lang="ts">
import PortalSearch from './PortalSearch.vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { accountPlayers } from '../store/playerRoster'
import { PORTAL_ACCOUNTS, usePortalStore } from '../store/usePortalStore'

const { state, players, currentAccount, switchAccount, memberTier, switchModule, navigateToModulePage } =
  usePortalStore()
const searchPanel = ref<InstanceType<typeof PortalSearch>>()


const accountChoices = computed(() => PORTAL_ACCOUNTS.map(account => {
  const player = accountPlayers(account.id)[0]
  return { ...account, name: player?.name ?? account.name, avatar: player?.name.slice(0, 1) ?? account.avatar,
    status: player ? 'JSTR ' + player.level.toFixed(1) : '待填写' }
}))

const accountMenuOpen = ref(false)
const accountWrapRef = ref<HTMLElement | null>(null)

function selectAccount(id: string) {
  switchAccount(id)
  accountMenuOpen.value = false
}

function goProfile() {
  accountMenuOpen.value = false
  navigateToModulePage(13)
}

function onDocClick(e: MouseEvent) {
  if (!accountMenuOpen.value) return
  if (accountWrapRef.value && !accountWrapRef.value.contains(e.target as Node)) {
    accountMenuOpen.value = false
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') accountMenuOpen.value = false
}

onMounted(() => {
  window.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header class="header">
    <div class="container header-rail">
      <div class="header-left">
        <div class="brand" role="button" tabindex="0" @click="switchModule(1)" @keyup.enter="switchModule(1)">
          <img class="brand-logo" src="../assets/jingshan-brand-white.png" alt="" />
          <div class="brand-text">
            <div class="brand-name">京山网球</div>
          </div>
        </div>
      </div>

      <div class="search-bar">
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.8-3.8" />
        </svg>
        <input
          v-model="state.searchQuery"
          type="text"
          placeholder="搜索球场、赛事、酒店、美食或文旅线路…"
          @keyup.enter="searchPanel?.search()"
        />
        <button
          v-if="state.searchQuery"
          type="button"
          class="search-clear"
          title="清空搜索"
          aria-label="清空搜索"
          @click="state.searchQuery = ''"
        >
          ×
        </button>
        <button type="button" class="search-btn" @click="searchPanel?.search()">搜索</button>
      </div>
      <PortalSearch ref="searchPanel" />

      <nav class="header-right" aria-label="快捷服务入口">
        <button
          type="button"
          class="hdr-pill"
          :class="{ active: state.isStandalonePage && state.activeModule === 14 }"
          @click="navigateToModulePage(14)"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="9" y1="13" x2="15" y2="13" />
            <line x1="9" y1="17" x2="13" y2="17" />
          </svg>
          <span>赛事申报</span>
        </button>

        <button
          type="button"
          class="hdr-pill"
          @click="state.showArrivalGuideModal = true"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="3 11 22 2 13 21 11 13 3 11" />
          </svg>
          <span>抵京指引</span>
        </button>

        <button
          type="button"
          class="hdr-pill"
          :class="{ active: state.isStandalonePage && state.activeModule === 12 }"
          @click="navigateToModulePage(12)"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4h15v12H9l-5 4v-4H3zM8 8h6M8 11h4M21 8v12h-4l-2 2" />
          </svg>
          <span>网旅论坛</span>
        </button>

        <button
          type="button"
          class="hdr-pill"
          :class="{ active: state.isStandalonePage && state.activeModule === 11 }"
          @click="navigateToModulePage(11)"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.5-5.1A8.5 8.5 0 1 1 21 12z" />
            <path d="M8.5 11.5h7" />
            <path d="M8.5 15h4.5" />
          </svg>
          <span>点评投诉</span>
        </button>

        <span class="hdr-divider" aria-hidden="true" />

        <div ref="accountWrapRef" class="hdr-account-wrap">
          <div
            class="member-chip hdr-account-split"
            :class="{ active: state.isStandalonePage && state.activeModule === 13 }"
          >
            <button type="button" class="hdr-account-main" @click="goProfile">
              <span class="avatar-sm">{{ players.length ? currentAccount.avatar : '客' }}</span>
              <span class="member-name">{{ players.length ? currentAccount.name : '个人中心' }}</span>
              <span v-if="players.length" class="hdr-city-tag">{{ currentAccount.city }}</span>
              <span v-if="players.length" class="member-tier-badge">{{ memberTier.code }}</span>
            </button>
            <button
              type="button"
              class="hdr-account-caret"
              aria-label="切换账户"
              :aria-expanded="accountMenuOpen"
              @click.stop="accountMenuOpen = !accountMenuOpen"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          <div v-if="accountMenuOpen" class="hdr-account-menu" role="menu">
            <button type="button" class="hdr-acct-item" @click="goProfile">
              <strong>个人中心</strong>
              <span>{{ memberTier.code }} · {{ state.points }}分</span>
            </button>
            <div class="hdr-acct-divider">切换账户</div>
            <button
              v-for="acc in accountChoices"
              :key="acc.id"
              type="button"
              class="hdr-acct-item"
              :class="{ current: acc.id === currentAccount.id }"
              @click="selectAccount(acc.id)"
            >
              <span class="hdr-acct-row">
                <span class="hdr-acct-avatar">{{ acc.avatar }}</span>
                <strong>{{ acc.name }}</strong>
                <span class="hdr-acct-city">{{ acc.city }} · {{ acc.status }}</span>
              </span>
              <span v-if="acc.id === currentAccount.id" class="hdr-acct-check">✓</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  height: 72px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(15, 38, 31, 0.08);
  box-shadow: 0 2px 14px rgba(8, 34, 25, 0.04);
}
.header-rail {
  width: 1280px;
  max-width: calc(100% - 40px);
}
.brand-name {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.search-bar {
  height: 42px;
  min-width: 0;
  border-radius: 6px;
  background: #f4f6f4;
  border-color: rgba(15, 38, 31, 0.11);
}
.search-btn {
  height: 32px;
  border-radius: 4px;
}
.hdr-pill {
  height: 36px;
  border-radius: 6px;
}
@media (max-width: 1024px) {
  .header {
    height: auto;
    position: relative;
    padding: 8px 0;
  }
}
@media (max-width: 700px) {
  .header {
    padding-top: max(8px, env(safe-area-inset-top));
  }
  .brand-name {
    font-size: 18px;
  }
  .search-bar {
    height: 38px;
  }
  .hdr-pill {
    height: auto;
  }
}
.hdr-account-wrap {
  position: relative;
}
.hdr-account-split {
  padding: 0;
  gap: 0;
  overflow: hidden;
}
.hdr-account-main {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 100%;
  padding: 4px 8px 4px 5px;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
}
.hdr-city-tag {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--primary-dark);
  background: rgba(11, 115, 82, 0.1);
  padding: 1px 6px;
  border-radius: 999px;
}
.hdr-account-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 100%;
  border: none;
  border-left: 1px solid rgba(196, 138, 25, 0.28);
  background: transparent;
  color: #8c5a06;
  transition: background-color 0.14s ease;
}
.hdr-account-caret:hover {
  background: rgba(196, 138, 25, 0.14);
}
.hdr-account-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 210px;
  background: #fff;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  box-shadow: var(--shadow-lg);
  padding: 6px;
  z-index: 600;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.hdr-acct-divider {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-3);
  padding: 6px 8px 4px;
  border-top: 1px solid var(--line);
  margin-top: 4px;
}
.hdr-acct-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--ink);
  font-size: 13px;
  text-align: left;
  transition: background-color 0.14s ease;
}
.hdr-acct-item:hover {
  background: #f2f9f6;
}
.hdr-acct-item.current {
  background: var(--primary-light);
  color: var(--primary-dark);
}
.hdr-acct-item > span:last-child {
  font-size: 12px;
  color: var(--ink-3);
}
.hdr-acct-row {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.hdr-acct-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #e9f3ee;
  color: var(--primary-dark);
  font-size: 11.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.hdr-acct-city {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-3);
}
.hdr-acct-check {
  color: var(--primary) !important;
  font-weight: 900;
}
</style>
