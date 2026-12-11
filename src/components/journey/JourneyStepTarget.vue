<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PortalTournament, TournamentDivision } from '../../mock/tournamentsData'
import type { JourneyMode } from '../../store/journeyState'
import type { CourtVenue } from '../../types/portal'
import { buildVenueSlots, getJourneyDates, getOpenDivisions, type JourneyCourtSlot } from './journeyData'

const props = defineProps<{
  mode: JourneyMode
  tournaments: PortalTournament[]
  selectedTournamentId: string
  selectedDivisionId: string
  players: { id: string; name: string; level: number; unit?: string }[]
  selectedPlayerIds: string[]
  courts: CourtVenue[]
  selectedVenueId: string
  selectedCourtId: string
  selectedDateIso: string
  selectedSlotKeys: string[]
  bookedCourtKeys: string[]
  discountRate: number
}>()

const emit = defineEmits<{
  'update:selectedTournamentId': [id: string]
  'update:selectedDivisionId': [id: string]
  'update:selectedPlayerIds': [ids: string[]]
  'update:selectedVenueId': [id: string]
  'update:selectedCourtId': [id: string]
  'update:selectedDateIso': [iso: string]
  'update:selectedSlotKeys': [keys: string[]]
  openFullModule: []
  openDetail: [kind: 'tournament' | 'venue', id: string]
}>()

const dates = getJourneyDates()
const surfaceFilter = ref<string>('全部')
const courtSearch = ref('')

const activeTournament = computed(
  () => props.tournaments.find((t) => t.id === props.selectedTournamentId) ?? props.tournaments[0],
)
const activeDivisions = computed<TournamentDivision[]>(() =>
  activeTournament.value ? getOpenDivisions(activeTournament.value) : [],
)

const surfaces = computed(() => {
  const set = new Set<string>(['全部'])
  props.courts.forEach((v) => v.surfaces.forEach((s) => set.add(s)))
  return [...set].slice(0, 6)
})

const filteredCourts = computed(() => {
  const q = courtSearch.value.trim().toLowerCase()
  return props.courts
    .filter((v) => {
      const okSurface = surfaceFilter.value === '全部' || v.surfaces.includes(surfaceFilter.value as never)
      const okQ = !q || v.name.toLowerCase().includes(q) || v.region.toLowerCase().includes(q)
      return okSurface && okQ
    })
    .slice(0, 6)
})

const activeVenue = computed(
  () => props.courts.find((c) => c.id === props.selectedVenueId) ?? filteredCourts.value[0] ?? props.courts[0],
)

const openCourtUnits = computed(() => (activeVenue.value?.courts ?? []).filter((c) => !c.closed))

const availableSlots = computed<JourneyCourtSlot[]>(() => {
  if (!activeVenue.value) return []
  return buildVenueSlots(
    activeVenue.value,
    props.selectedDateIso,
    props.bookedCourtKeys,
    props.discountRate,
    props.selectedCourtId,
  )
})

watch(
  activeVenue,
  (venue) => {
    if (!venue) return
    const valid = venue.courts.some((c) => c.id === props.selectedCourtId && !c.closed)
    if (!valid) {
      const firstOpen = venue.courts.find((c) => !c.closed)
      if (firstOpen) emit('update:selectedCourtId', firstOpen.id)
    }
  },
  { immediate: true },
)

function selectTournament(t: PortalTournament) {
  emit('update:selectedTournamentId', t.id)
  const divs = getOpenDivisions(t)
  if (divs[0]) emit('update:selectedDivisionId', divs[0].id)
}

function togglePlayer(id: string) {
  const next = props.selectedPlayerIds.includes(id)
    ? props.selectedPlayerIds.filter((item) => item !== id)
    : [...props.selectedPlayerIds, id]
  emit('update:selectedPlayerIds', next)
}

function selectVenue(venue: CourtVenue) {
  emit('update:selectedVenueId', venue.id)
  const firstOpen = venue.courts.find((c) => !c.closed)
  if (firstOpen) emit('update:selectedCourtId', firstOpen.id)
  emit('update:selectedSlotKeys', [])
}

function selectCourtUnit(courtId: string) {
  emit('update:selectedCourtId', courtId)
  emit('update:selectedSlotKeys', [])
}

function toggleSlot(slot: JourneyCourtSlot) {
  if (slot.booked) return
  const exists = props.selectedSlotKeys.includes(slot.key)
  const next = exists
    ? props.selectedSlotKeys.filter((k) => k !== slot.key)
    : [...props.selectedSlotKeys, slot.key]
  emit('update:selectedSlotKeys', next)
}
</script>

<template>
  <div class="step-panel">
    <!-- 模式 A：我要比赛（选赛事 + 组别 + 参赛人） -->
    <template v-if="mode === 'match'">
      <div class="step-head">
        <div>
          <h2 class="step-title">选择要报名的赛事</h2>
          <p class="step-lead">选定赛事后，后续交通、酒店与游玩推荐将自动按主赛场位置为您就近匹配。</p>
        </div>
        <button type="button" class="link-btn" @click="emit('openFullModule')">进入完整赛事大厅 →</button>
      </div>

      <div class="card-grid">
        <article
          v-for="item in tournaments"
          :key="item.id"
          class="select-card"
          :class="{ active: item.id === activeTournament?.id }"
          @click="selectTournament(item)"
        >
          <div class="card-cover">
            <img :src="item.photo" :alt="item.name" />
            <span class="status-chip" :class="item.status === '进行中' ? 'live' : 'open'">{{ item.status }}</span>
          </div>
          <div class="card-body">
            <div class="card-top-row">
              <h3 class="card-name">{{ item.name }}</h3>
            </div>
            <div class="meta-line"><span>📅 {{ item.dateRange }}</span></div>
            <div class="meta-line"><span>📍 {{ item.venue }}</span></div>
            <div class="card-foot">
              <span class="price-text">
                ¥{{ Math.min(...item.divisions.map((d) => d.fee)) }}<small> 起</small>
              </span>
              <span class="check-indicator">{{ item.id === activeTournament?.id ? '已选定 ✓' : '选择赛事' }}</span>
            </div>
          </div>
        </article>
      </div>

      <!-- 组别与选手选择 -->
      <div v-if="activeTournament" class="sub-box">
        <div class="sub-box-head">
          <h3>选择参赛组别与选手 · {{ activeTournament.shortName }}</h3>
          <button type="button" class="link-btn" @click="emit('openDetail', 'tournament', activeTournament.id)">
            查看赛事规程与赛程
          </button>
        </div>

        <div class="division-grid">
          <button
            v-for="div in activeDivisions"
            :key="div.id"
            type="button"
            class="division-btn"
            :class="{ active: div.id === selectedDivisionId }"
            @click="emit('update:selectedDivisionId', div.id)"
          >
            <div class="div-name">{{ div.name }}</div>
            <div class="div-meta">
              <span>{{ div.limitText }}</span>
              <strong>¥{{ div.fee }}</strong>
            </div>
          </button>
        </div>

        <div class="player-row">
          <span class="row-label">参赛选手</span>
          <div v-if="players.length" class="player-chips">
            <button
              v-for="p in players"
              :key="p.id"
              type="button"
              class="player-chip"
              :class="{ active: selectedPlayerIds.includes(p.id) }"
              @click="togglePlayer(p.id)"
            >
              <span>{{ p.name }}</span>
              <small>JSTR {{ p.level.toFixed(1) }}</small>
            </button>
          </div>
          <span v-else class="empty-hint">提交行程时将以当前账户默认选手身份报名</span>
        </div>
      </div>
    </template>

    <!-- 模式 B：我要订场（选球馆 + 日期 + 场地 + 时段） -->
    <template v-else>
      <div class="step-head">
        <div>
          <h2 class="step-title">选择球馆与打球时段</h2>
          <p class="step-lead">选定球馆后，后续停车充电、周边住宿与打球后吃喝玩乐将围绕该球馆就近推荐。</p>
        </div>
        <button type="button" class="link-btn" @click="emit('openFullModule')">进入完整订场地图 →</button>
      </div>

      <div class="filter-bar">
        <div class="filter-pills">
          <button
            v-for="s in surfaces"
            :key="s"
            type="button"
            class="pill-btn"
            :class="{ active: surfaceFilter === s }"
            @click="surfaceFilter = s"
          >
            {{ s }}
          </button>
        </div>
        <input
          v-model="courtSearch"
          type="search"
          class="filter-input"
          placeholder="搜索球馆名称或区域…"
        />
      </div>

      <div class="card-grid">
        <article
          v-for="venue in filteredCourts"
          :key="venue.id"
          class="select-card"
          :class="{ active: venue.id === activeVenue?.id }"
          @click="selectVenue(venue)"
        >
          <div class="card-cover">
            <img :src="venue.photo" :alt="venue.name" />
            <span class="status-chip open">{{ venue.region }}</span>
          </div>
          <div class="card-body">
            <h3 class="card-name">{{ venue.name }}</h3>
            <div class="meta-line"><span>📍 {{ venue.address }}</span></div>
            <div class="meta-line"><span>★ {{ venue.rating.toFixed(1) }} · {{ venue.surfaces.join(' / ') }}</span></div>
            <div class="card-foot">
              <span class="price-text">
                <template v-if="venue.minPrice > 0">¥{{ venue.minPrice }}<small>/小时起</small></template>
                <template v-else>免费开放</template>
              </span>
              <span class="check-indicator">{{ venue.id === activeVenue?.id ? '已选定 ✓' : '选择球馆' }}</span>
            </div>
          </div>
        </article>
      </div>

      <!-- 日期、片区与时段 -->
      <div v-if="activeVenue" class="sub-box">
        <div class="sub-box-head">
          <h3>选择日期与具体时段 · {{ activeVenue.name }}</h3>
          <button type="button" class="link-btn" @click="emit('openDetail', 'venue', activeVenue.id)">
            查看场馆详情
          </button>
        </div>

        <div class="date-strip">
          <button
            v-for="d in dates"
            :key="d.iso"
            type="button"
            class="date-btn"
            :class="{ active: d.iso === selectedDateIso }"
            @click="emit('update:selectedDateIso', d.iso); emit('update:selectedSlotKeys', [])"
          >
            <strong>{{ d.shortDate }}</strong>
            <span>{{ d.weekday }}</span>
          </button>
        </div>

        <div v-if="openCourtUnits.length" class="unit-strip">
          <button
            v-for="u in openCourtUnits.slice(0, 8)"
            :key="u.id"
            type="button"
            class="pill-btn"
            :class="{ active: u.id === selectedCourtId }"
            @click="selectCourtUnit(u.id)"
          >
            {{ u.name }}（{{ u.surface }}）
          </button>
        </div>

        <div class="slot-grid">
          <button
            v-for="slot in availableSlots"
            :key="slot.key"
            type="button"
            class="slot-btn"
            :class="{ active: selectedSlotKeys.includes(slot.key), booked: slot.booked }"
            :disabled="slot.booked"
            @click="toggleSlot(slot)"
          >
            <span class="slot-time">{{ slot.timeLabel }}</span>
            <strong class="slot-price">{{ slot.booked ? '已约' : `¥${slot.memberPrice}` }}</strong>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.step-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.step-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.step-title {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  color: #0f261f;
}

.step-lead {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: #5a726a;
}

.link-btn {
  flex: none;
  border: 0;
  background: transparent;
  color: #0b7352;
  font-size: 13.5px;
  font-weight: 700;
  padding: 4px 0;
}

.link-btn:hover {
  text-decoration: underline;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-input {
  width: 240px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  font-size: 13.5px;
  color: #0f261f;
}

.pill-btn {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #d3e1db;
  border-radius: 2px;
  background: #ffffff;
  color: #2f4a42;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.16s ease;
}

.pill-btn.active {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.select-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.select-card:hover {
  border-color: #7eb8a3;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(15, 38, 31, 0.08);
}

.select-card.active {
  border-color: #0b7352;
  box-shadow: 0 0 0 2px rgba(11, 115, 82, 0.16);
}

.card-cover {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #10261f;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-chip {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 2px;
  color: #ffffff;
  background: rgba(11, 115, 82, 0.92);
}

.status-chip.live {
  background: rgba(217, 82, 36, 0.94);
}

.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 14px;
}

.card-name {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #0f261f;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.meta-line {
  font-size: 12.5px;
  color: #5b726a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid #edf3f0;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.price-text {
  font-size: 17px;
  font-weight: 800;
  color: #d95224;
}

.price-text small {
  font-size: 12px;
  font-weight: 500;
  color: #6b8079;
}

.check-indicator {
  font-size: 12.5px;
  font-weight: 700;
  color: #0b7352;
}

.sub-box {
  padding: 18px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #f8fbfa;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sub-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sub-box-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.division-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.division-btn {
  padding: 12px 14px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.division-btn.active {
  border-color: #0b7352;
  background: #edf8f3;
}

.div-name {
  font-size: 14px;
  font-weight: 700;
  color: #0f261f;
}

.div-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: #5b726a;
}

.div-meta strong {
  font-size: 15px;
  color: #d95224;
}

.player-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.row-label {
  font-size: 13.5px;
  font-weight: 700;
  color: #2f4a42;
}

.player-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.player-chip {
  padding: 6px 12px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #0f261f;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
}

.player-chip small {
  font-weight: 600;
  color: #5b726a;
}

.player-chip.active {
  border-color: #0b7352;
  background: #0b7352;
  color: #ffffff;
}

.player-chip.active small {
  color: rgba(255, 255, 255, 0.86);
}

.empty-hint {
  font-size: 13px;
  color: #5b726a;
}

.date-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
}

.date-btn {
  padding: 8px 6px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: #1c3a30;
}

.date-btn strong {
  font-size: 13.5px;
}

.date-btn span {
  font-size: 12px;
  color: #637a73;
}

.date-btn.active {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

.date-btn.active span {
  color: rgba(255, 255, 255, 0.86);
}

.unit-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.slot-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.slot-btn {
  padding: 10px 8px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: #0f261f;
}

.slot-time {
  font-size: 12.5px;
  font-weight: 600;
}

.slot-price {
  font-size: 14px;
  color: #0b7352;
}

.slot-btn.active {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

.slot-btn.active .slot-price {
  color: #c8f542;
}

.slot-btn.booked {
  background: #f0f4f2;
  color: #93a69f;
  cursor: not-allowed;
}

.slot-btn.booked .slot-price {
  color: #93a69f;
}

@media (max-width: 900px) {
  .card-grid,
  .division-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .slot-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .card-grid,
  .division-grid {
    grid-template-columns: 1fr;
  }
  .date-strip {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
