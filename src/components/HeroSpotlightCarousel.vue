<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { getOpenTournamentOptions, getTournamentEntries } from '../mock/tournamentRegistration'
import { getCourtBookingDates } from '../mock/schedules'
import { HERO_SLIDES } from '../mock/data'
import { eligibility } from '../store/playerProfiles'
import { usePortalStore } from '../store/usePortalStore'

const {
  state, players,
  switchModule,
  openTournamentRegistration,
  openActionModal,
  openHotelDetail,
} = usePortalStore()

const slideIndex = ref(0)
const paused = ref(false)
let timer: number | undefined

const currentSlide = computed(() => HERO_SLIDES[slideIndex.value] ?? HERO_SLIDES[0]!)

function nextSlide() {
  slideIndex.value = (slideIndex.value + 1) % HERO_SLIDES.length
}
function prevSlide() {
  slideIndex.value = (slideIndex.value - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
}

onMounted(() => {
  timer = window.setInterval(() => {
    if (!paused.value) nextSlide()
  }, 6000)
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

// Right 2-Tab Quick Action Widget
const widgetTab = ref<'court' | 'event'>('court')
const courtDates = getCourtBookingDates()
const courtDate = ref(courtDates[0]!)
const courtPeriod = ref('上午')
const courtSurface = ref('全部')

const openEvents = computed(() => {
  const self = players.value[0]
  return getOpenTournamentOptions(state.orders).flatMap(({ event, divisions }) => {
    const eligibleDivisions = self
      ? divisions.filter((group) =>
          !eligibility(self, group, event.dateRange.slice(0, 10))
          && !getTournamentEntries(state.orders, event.id, group.id)
            .some(entry => entry.playerId ? entry.playerId === self.id : entry.playerName === self.name),
        )
      : divisions
    return eligibleDivisions.length ? [{ event, divisions: eligibleDivisions }] : []
  })
})
const eventId = ref('')
const eventGroup = ref('')
const eventChoice = computed(() => openEvents.value.find(({ event }) => event.id === eventId.value) ?? openEvents.value[0])
watch(eventChoice, (choice) => {
  eventId.value = choice?.event.id ?? ''
  if (!choice?.divisions.some((group) => group.id === eventGroup.value)) eventGroup.value = choice?.divisions.find(group => group.jstrLevel === players.value[0]?.level)?.id ?? choice?.divisions[0]?.id ?? ''
}, { immediate: true })

function submitCourtQuery() {
  switchModule(2, { period: courtPeriod.value, date: courtDate.value.iso, surface: courtSurface.value, region: '全部' })
}

function submitQuickEvent() {
  if (eventChoice.value && eventGroup.value) openTournamentRegistration(eventChoice.value.event.id, eventGroup.value)
}
</script>

<template>
  <section
    class="hero-carousel"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <!-- 多图背景叠化切换 -->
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
    <div class="hero-carousel-scrim" />

    <div class="container hero-carousel-inner">
      <!-- Left Rotating Spotlight Content -->
      <div class="hero-left">
        <h1 class="hero-main-title">
          {{ currentSlide.titlePrefix }}<em>{{ currentSlide.titleHighlight }}</em>
        </h1>

        <div class="hero-cta-row">
          <button type="button" class="hero-cta-primary" @click="triggerSlideAction(currentSlide.primaryAction)">
            <svg
              v-if="'kind' in currentSlide.primaryAction && currentSlide.primaryAction.kind === 'video'"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
            <svg
              v-else-if="'kind' in currentSlide.primaryAction && currentSlide.primaryAction.kind === 'subsidy'"
              width="16"
              height="16"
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
              width="16"
              height="16"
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
              width="16"
              height="16"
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
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <!-- 统一三列等宽数据条 -->
        <div class="hero-stats-bar">
          <div v-for="st in currentSlide.stats" :key="st.label" class="hero-stat-cell">
            <div class="hero-stat-num">{{ st.num }}</div>
            <div class="hero-stat-lbl">{{ st.label }}</div>
          </div>
        </div>
      </div>

      <!-- Right Floating 2-Tab Quick Widget -->
      <div class="hero-widget">
        <div class="hw-tabs">
          <button type="button" class="hw-tab" :class="{ active: widgetTab === 'court' }" @click="widgetTab = 'court'">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M5.5 6.8c3.3 2.5 3.3 7.9 0 10.4M18.5 6.8c-3.3 2.5-3.3 7.9 0 10.4" />
            </svg>
            <span>快速订场</span>
          </button>
          <button type="button" class="hw-tab" :class="{ active: widgetTab === 'event' }" @click="widgetTab = 'event'">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" />
            </svg>
            <span>赛事报名</span>
          </button>
        </div>

        <!-- Tab 1: Quick Court Search -->
        <div class="hw-panel" :inert="widgetTab !== 'court'">
          <fieldset class="quick-court-dates">
            <legend>预约日期 · {{ courtDate.fullTitle }}</legend>
            <div class="date-strip-7">
              <button v-for="day in courtDates" :key="day.iso" type="button" class="date-chip"
                :class="{ active: courtDate.iso === day.iso }" :aria-pressed="courtDate.iso === day.iso"
                :aria-label="day.fullTitle" @click="courtDate = day">
                <span>{{ day.shortDate }}</span>
                <strong>{{ day.weekday }}</strong>
              </button>
            </div>
          </fieldset>
          <div class="hw-grid quick-court-filters">
            <div class="hw-field">
              <label for="quick-surface">场地类型</label>
              <select id="quick-surface" v-model="courtSurface">
                <option value="全部">全部地面类型</option>
                <option value="硬地">标准硬地场</option>
                <option value="红土">特色红土场</option>
                <option value="室内风雨">室内风雨场</option>
              </select>
            </div>
            <div class="hw-field">
              <label for="quick-period">时间段</label>
              <select id="quick-period" v-model="courtPeriod">
                <option>上午</option>
                <option>下午</option>
                <option value="晚间">晚上</option>
              </select>
            </div>
          </div>
          <button type="button" class="hw-cta" @click="submitCourtQuery">查询球场</button>
        </div>

        <!-- Tab 2: Quick Event Register -->
        <div class="hw-panel" :inert="widgetTab !== 'event'">
          <div class="hw-grid">
            <div class="hw-field" style="grid-column: span 2">
              <label for="hero-event">选择可报名赛事</label>
              <select id="hero-event" v-model="eventId" :disabled="!openEvents.length">
                <option v-if="!openEvents.length" value="">暂无可报名赛事</option>
                <option v-for="{ event } in openEvents" :key="event.id" :value="event.id">{{ event.name }}</option>
              </select>
            </div>
            <div class="hw-field">
              <label for="hero-ability-level">我的 JSTR 初评</label>
              <output id="hero-ability-level">{{ players[0]?.level.toFixed(1) ?? '待定级' }}</output>
            </div>
            <div class="hw-field">
              <label for="hero-event-group">参赛组别</label>
              <select id="hero-event-group" v-model="eventGroup" :disabled="!eventChoice">
                <option v-if="!eventChoice" value="">暂无可报名组别</option>
                <option v-for="group in eventChoice?.divisions" :key="group.id" :value="group.id">{{ group.name }}</option>
              </select>
            </div>
          </div>
          <button type="button" class="hw-cta" :disabled="!eventGroup" @click="submitQuickEvent">一键报名</button>
        </div>
      </div>
    </div>
    <button type="button" class="carousel-arrow carousel-prev" title="上一热点" aria-label="上一热点" @click="prevSlide">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
    <button type="button" class="carousel-arrow carousel-next" title="下一热点" aria-label="下一热点" @click="nextSlide">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
    <div class="carousel-indicators" role="group" aria-label="轮播图快速切换">
      <button
        v-for="(slide, index) in HERO_SLIDES"
        :key="slide.id"
        type="button"
        :aria-label="`切换到第 ${index + 1} 张：${slide.titlePrefix}${slide.titleHighlight}`"
        :aria-current="index === slideIndex ? 'true' : undefined"
        @click="slideIndex = index"
      />
    </div>
  </section>
</template>
