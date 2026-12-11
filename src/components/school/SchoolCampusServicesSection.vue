<script setup lang="ts">
import { computed, ref } from 'vue'
import PaginationBar from '../PaginationBar.vue'
import { SUMMER_CAMP, type SummerCampTrack } from '../../data/schoolProfile'
import {
  SCHOOL_FITNESS_COACHES,
  SCHOOL_REHAB_ITEMS,
  SCHOOL_REHAB_SPECIALISTS,
  SCHOOL_TECH_COACHES,
  type CampusServiceCoach,
  type CampusServiceKind,
  type RehabServiceItem,
} from '../../data/schoolServicesData'
import { useSchoolArchiveStore, type ArchiveRecordType } from '../../store/schoolArchiveStore'
import { usePortalStore } from '../../store/usePortalStore'
import SchoolServiceBookingModal, { type BookingModalPayload } from './SchoolServiceBookingModal.vue'

const { players, createQuickOrder, showToast } = usePortalStore()
const { archiveState, addRecord } = useSchoolArchiveStore()

const activeServiceTab = ref<CampusServiceKind>('tech')
const techPage = ref(1)
const TECH_PAGE_SIZE = 6

const archiveFilter = ref<'全部' | ArchiveRecordType>('全部')
const bookingPayload = ref<BookingModalPayload | null>(null)
const archiveSectionRef = ref<HTMLElement | null>(null)

const pagedTechCoaches = computed(() => {
  const start = (techPage.value - 1) * TECH_PAGE_SIZE
  return SCHOOL_TECH_COACHES.slice(start, start + TECH_PAGE_SIZE)
})

const currentCoaches = computed<CampusServiceCoach[]>(() => {
  if (activeServiceTab.value === 'tech') return pagedTechCoaches.value
  if (activeServiceTab.value === 'fitness') return SCHOOL_FITNESS_COACHES
  return SCHOOL_REHAB_SPECIALISTS
})

const filteredArchives = computed(() => {
  if (archiveFilter.value === '全部') return archiveState.records
  return archiveState.records.filter((r) => r.type === archiveFilter.value)
})

const defaultStudentName = computed(() => players.value[0]?.name || '青少年学员')

function openCampBooking(track: SummerCampTrack, termLabel?: string) {
  bookingPayload.value = { mode: 'camp', track, termLabel }
}

function openServiceBooking(coach: CampusServiceCoach, rehabItem?: RehabServiceItem) {
  bookingPayload.value = { mode: 'service', coach, rehabItem }
}

function scrollToArchive() {
  archiveSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function handleBookingConfirm(result: {
  mode: 'camp' | 'service'
  archiveType: ArchiveRecordType
  studentName: string
  title: string
  subtitle: string
  instructor: string
  scheduleText: string
  location: string
  fee: number
  summary: string
}) {
  bookingPayload.value = null
  const record = addRecord({
    type: result.archiveType,
    studentName: result.studentName,
    title: result.title,
    instructor: result.instructor,
    scheduleText: result.scheduleText,
    location: result.location,
    fee: result.fee,
    summary: result.summary,
  })
  await createQuickOrder('课程', result.title, result.subtitle, result.fee, result.mode === 'camp' ? 200 : 60)
  showToast(`已自动记入训练康复档案（${record.archiveCode}），学校后台已同步`)
}
</script>

<template>
  <div class="scs-wrap">
    <!-- 1. 湖北省网球学校 · 夏令营在线报名 -->
    <section class="scs-block">
      <div class="card flex-between tr-sec-bar">
        <div class="flex-row" style="gap: 8px; flex-wrap: wrap">
          <strong class="tr-sec-title">☀️ 湖北省网球学校 · 夏令营在线报名</strong>
          <span class="tag green">7–16岁 · 4人小班 · 120人/期</span>
        </div>
        <button type="button" class="scs-archive-jump" @click="scrollToArchive">
          查看孩子训练康复档案（{{ archiveState.records.length }}条） →
        </button>
      </div>

      <div class="scs-terms-strip">
        <div v-for="term in SUMMER_CAMP.terms" :key="term.label" class="scs-term-pill">
          <strong>{{ term.label }}</strong>
          <span>{{ term.training }}</span>
        </div>
      </div>

      <div class="scs-camp-grid">
        <article
          v-for="track in SUMMER_CAMP.tracks"
          :key="track.name"
          class="card scs-camp-card"
          :class="{ featured: track.name.includes('全训班') }"
        >
          <div class="scs-camp-top">
            <div class="scs-camp-head">
              <strong>{{ track.name }}</strong>
              <span v-if="track.name.includes('全训班')" class="tag orange">热门参训</span>
              <span v-else class="tag green">{{ track.audience }}</span>
            </div>
            <p class="scs-camp-desc">{{ track.schedule }}</p>
            <div class="scs-camp-meta">
              <span>⏱ {{ track.totalHours }}</span>
              <span>🏫 省网校新校区</span>
              <span>🎫 在籍生训练费8折</span>
            </div>
          </div>

          <div class="scs-camp-foot">
            <span class="scs-price">¥{{ track.price }}<small>/人/期</small></span>
            <button type="button" class="btn-primary scs-btn" @click="openCampBooking(track)">
              立即报名参训
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 2. 校内专项预约（对应小程序：技术加训 / 体能加训 / 康复理疗） -->
    <section class="scs-block">
      <div class="card flex-between tr-sec-bar">
        <div class="flex-row" style="gap: 8px; flex-wrap: wrap">
          <strong class="tr-sec-title">🏟️ 校内专项在线预约</strong>
          <span class="tag gold">同步湖北省网球学校小程序</span>
        </div>
        <div class="scs-tabs" role="tablist" aria-label="校内预约模块切换">
          <button
            type="button"
            role="tab"
            :aria-selected="activeServiceTab === 'tech'"
            class="scs-tab"
            :class="{ active: activeServiceTab === 'tech' }"
            @click="activeServiceTab = 'tech'"
          >
            🎾 技术加训（{{ SCHOOL_TECH_COACHES.length }}）
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeServiceTab === 'fitness'"
            class="scs-tab"
            :class="{ active: activeServiceTab === 'fitness' }"
            @click="activeServiceTab = 'fitness'"
          >
            🏃 体能加训（{{ SCHOOL_FITNESS_COACHES.length }}）
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeServiceTab === 'rehab'"
            class="scs-tab"
            :class="{ active: activeServiceTab === 'rehab' }"
            @click="activeServiceTab = 'rehab'"
          >
            🩺 康复理疗（{{ SCHOOL_REHAB_SPECIALISTS.length }}）
          </button>
        </div>
      </div>

      <!-- 教练/康复师卡片网格 -->
      <div class="scs-coach-grid" :class="{ single: activeServiceTab === 'rehab' }">
        <article v-for="coach in currentCoaches" :key="coach.id" class="card scs-coach-card">
          <img class="scs-avatar" :src="coach.photo" :alt="coach.name" loading="lazy" />
          <div class="scs-coach-body">
            <div class="scs-coach-top">
              <strong class="scs-coach-name">{{ coach.name }}</strong>
              <span class="scs-stars">★★★★★ {{ coach.rating.toFixed(1) }}分</span>
            </div>
            <div class="scs-level-line">
              <span class="scs-medal">🏅 {{ coach.levelBadge }}</span>
              <span class="scs-exp">从业年限：{{ coach.experienceYears }}年</span>
            </div>
            <p class="scs-specialty" :title="coach.specialty">擅长方向：{{ coach.specialty }}</p>
            <div class="scs-coach-foot">
              <span class="scs-price">¥{{ coach.price }}<small>{{ coach.unit }}</small></span>
              <button type="button" class="btn-primary scs-btn" @click="openServiceBooking(coach)">
                在线预约
              </button>
            </div>
          </div>
        </article>
      </div>

      <PaginationBar
        v-if="activeServiceTab === 'tech' && SCHOOL_TECH_COACHES.length > TECH_PAGE_SIZE"
        v-model:page="techPage"
        :total="SCHOOL_TECH_COACHES.length"
        :page-size="TECH_PAGE_SIZE"
        unit="位教练"
      />

      <!-- 康复理疗页签下附加校内理疗服务项 -->
      <div v-if="activeServiceTab === 'rehab'" class="scs-rehab-grid">
        <article v-for="item in SCHOOL_REHAB_ITEMS" :key="item.id" class="card scs-rehab-card">
          <div class="scs-rehab-top">
            <strong>{{ item.name }}</strong>
            <span class="tag green">{{ item.duration }}</span>
          </div>
          <p>{{ item.desc }}</p>
          <div class="scs-camp-foot">
            <span class="scs-price">¥{{ item.price }}<small>/次</small></span>
            <button
              type="button"
              class="btn-orange scs-btn"
              @click="openServiceBooking(SCHOOL_REHAB_SPECIALISTS[0]!, item)"
            >
              预约校内理疗
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. 孩子训练康复档案（家长随时翻阅 · 学校后台同步跟踪） -->
    <section ref="archiveSectionRef" class="scs-block">
      <div class="card flex-between tr-sec-bar">
        <div class="flex-row" style="gap: 8px; flex-wrap: wrap">
          <strong class="tr-sec-title">📋 孩子训练康复档案</strong>
          <span class="tag green">家长随时翻阅 · 学校后台实时跟踪</span>
        </div>
        <div class="scs-filter-row">
          <button
            v-for="tab in (['全部', '夏令营参训', '技术加训', '体能加训', '康复理疗'] as const)"
            :key="tab"
            type="button"
            class="scs-filter-chip"
            :class="{ active: archiveFilter === tab }"
            @click="archiveFilter = tab"
          >
            {{ tab }}
          </button>
        </div>
      </div>

      <div class="scs-archive-list">
        <article v-for="rec in filteredArchives" :key="rec.id" class="card scs-archive-card">
          <div class="scs-archive-head">
            <div class="flex-row" style="gap: 8px; flex-wrap: wrap">
              <span
                class="tag"
                :class="
                  rec.type === '康复理疗'
                    ? 'red'
                    : rec.type === '夏令营参训'
                      ? 'orange'
                      : rec.type === '体能加训'
                        ? 'gold'
                        : 'green'
                "
              >
                {{ rec.type }}
              </span>
              <strong class="scs-archive-title">{{ rec.title }}</strong>
            </div>
            <span class="scs-sync-badge">✓ {{ rec.backendStatus }}</span>
          </div>

          <div class="scs-archive-meta">
            <span>👤 学员：{{ rec.studentName }}</span>
            <span>🧑‍🏫 负责师资：{{ rec.instructor }}</span>
            <span>📅 时间：{{ rec.scheduleText }}</span>
            <span>📍 {{ rec.location }}</span>
            <span>🆔 档案号：{{ rec.archiveCode }}</span>
          </div>

          <p class="scs-archive-summary">{{ rec.summary }}</p>

          <div class="scs-archive-foot">
            <span>记录时间：{{ rec.createdAt }}</span>
            <strong>费用：¥{{ rec.fee }}</strong>
          </div>
        </article>
      </div>
    </section>

    <SchoolServiceBookingModal
      :payload="bookingPayload"
      :default-student-name="defaultStudentName"
      @close="bookingPayload = null"
      @confirm="handleBookingConfirm"
    />
  </div>
</template>

<style scoped>
.scs-wrap {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.scs-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.scs-archive-jump {
  border: 1px solid #b9d7c9;
  background: #eff8f3;
  color: var(--primary);
  font-size: 13px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
}
.scs-archive-jump:hover {
  background: #e1f2e9;
}
.scs-terms-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.scs-term-pill {
  background: #f5faf7;
  border: 1px solid #d5e6dd;
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}
.scs-term-pill strong {
  color: var(--primary);
  white-space: nowrap;
}
.scs-camp-grid,
.scs-rehab-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.scs-camp-card,
.scs-rehab-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #d6e6de;
}
.scs-camp-card.featured {
  border-color: #167a58;
  background: linear-gradient(180deg, #f4fbf7 0%, #ffffff 42%);
}
.scs-camp-head,
.scs-rehab-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.scs-camp-head strong,
.scs-rehab-top strong {
  font-size: 16px;
  color: var(--ink);
}
.scs-camp-desc,
.scs-rehab-card p {
  margin: 0;
  font-size: 13.5px;
  color: var(--ink-2);
  line-height: 1.6;
}
.scs-camp-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  font-size: 12.2px;
  color: var(--ink-3);
}
.scs-camp-foot,
.scs-coach-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}
.scs-price {
  font-size: 20px;
  font-weight: 800;
  color: var(--accent);
}
.scs-price small {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  margin-left: 2px;
}
.scs-btn {
  padding: 7px 14px;
  font-size: 13px;
  border-radius: 999px;
}
.scs-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.scs-tab {
  border: 1px solid #cce0d6;
  background: #fff;
  color: var(--ink-2);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.scs-tab.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
.scs-coach-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.scs-coach-grid.single {
  grid-template-columns: 1fr;
}
.scs-coach-card {
  padding: 14px;
  display: grid;
  grid-template-columns: 102px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  border: 1px solid #d6e6de;
}
.scs-avatar {
  width: 102px;
  height: 120px;
  object-fit: cover;
  object-position: center top;
  border-radius: 8px;
  border: 1px solid #e3ece7;
  background: #f4f7f5;
}
.scs-coach-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.scs-coach-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.scs-coach-name {
  font-size: 18px;
  color: var(--ink);
}
.scs-stars {
  font-size: 12.5px;
  font-weight: 700;
  color: #d98200;
}
.scs-level-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12.5px;
}
.scs-medal {
  color: #c77700;
  font-weight: 700;
}
.scs-exp {
  background: #f1f5f3;
  color: var(--ink-2);
  padding: 2px 8px;
  border-radius: 999px;
}
.scs-specialty {
  margin: 0;
  font-size: 12.8px;
  color: var(--ink-2);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.scs-filter-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.scs-filter-chip {
  border: 1px solid #d2e2da;
  background: #fff;
  color: var(--ink-2);
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.scs-filter-chip.active {
  background: #0f5f44;
  border-color: #0f5f44;
  color: #fff;
}
.scs-archive-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.scs-archive-card {
  padding: 14px 16px;
  border: 1px solid #d6e6de;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.scs-archive-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.scs-archive-title {
  font-size: 15px;
  color: var(--ink);
}
.scs-sync-badge {
  font-size: 12px;
  font-weight: 700;
  color: #0f6848;
  background: #e9f6ef;
  border: 1px solid #bfe2d0;
  padding: 3px 10px;
  border-radius: 999px;
}
.scs-archive-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12.5px;
  color: var(--ink-2);
}
.scs-archive-summary {
  margin: 0;
  padding: 9px 12px;
  border-radius: 6px;
  background: #f6faf8;
  border-left: 3px solid var(--primary);
  font-size: 13px;
  color: var(--ink-2);
  line-height: 1.6;
}
.scs-archive-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--ink-3);
}
.scs-archive-foot strong {
  color: var(--ink);
}
@media (max-width: 960px) {
  .scs-terms-strip,
  .scs-camp-grid,
  .scs-rehab-grid,
  .scs-coach-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 560px) {
  .scs-coach-card {
    grid-template-columns: 82px minmax(0, 1fr);
  }
  .scs-avatar {
    width: 82px;
    height: 98px;
  }
}
</style>
