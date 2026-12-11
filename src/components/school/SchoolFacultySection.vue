<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import PaginationBar from '../PaginationBar.vue'
import {
  SCHOOL_COACHES,
  SCHOOL_FACULTY_OVERVIEW,
  type SchoolCoach,
} from '../../data/schoolProfile'

const emit = defineEmits<{
  consultCoach: [coachName: string]
  openSummerPdf: []
}>()

const PAGE_SIZE = 6
const coachCategory = ref<'all' | 'tennis' | 'fitness'>('all')
const currentPage = ref(1)
const selectedCoach = ref<SchoolCoach | null>(null)

const filteredCoaches = computed(() => {
  if (coachCategory.value === 'all') return SCHOOL_COACHES
  return SCHOOL_COACHES.filter((c) => c.category === coachCategory.value)
})

const pagedCoaches = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredCoaches.value.slice(start, start + PAGE_SIZE)
})

const tennisCount = SCHOOL_COACHES.filter((c) => c.category === 'tennis').length
const fitnessCount = SCHOOL_COACHES.filter((c) => c.category === 'fitness').length

watch(coachCategory, () => {
  currentPage.value = 1
})

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && selectedCoach.value) {
    selectedCoach.value = null
  }
}

function handleConsult(coach: SchoolCoach) {
  const name = coach.name
  selectedCoach.value = null
  emit('consultCoach', name)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section id="school-faculty" class="sd-section">
    <header class="sd-sec-head">
      <h2>师资力量</h2>
      <div class="sd-seg" role="tablist" aria-label="师资分类">
        <button
          type="button"
          role="tab"
          :aria-selected="coachCategory === 'all'"
          :class="{ active: coachCategory === 'all' }"
          @click="coachCategory = 'all'"
        >
          全部（{{ SCHOOL_COACHES.length }}）
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="coachCategory === 'tennis'"
          :class="{ active: coachCategory === 'tennis' }"
          @click="coachCategory = 'tennis'"
        >
          网球专项教练（{{ tennisCount }}）
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="coachCategory === 'fitness'"
          :class="{ active: coachCategory === 'fitness' }"
          @click="coachCategory = 'fitness'"
        >
          体能与康复团队（{{ fitnessCount }}）
        </button>
      </div>
    </header>

    <div class="faculty-summary-grid">
      <div v-for="item in SCHOOL_FACULTY_OVERVIEW" :key="item.title" class="faculty-stat-box">
        <div class="faculty-stat-num">
          <strong>{{ item.value }}</strong>
          <span>{{ item.unit }}</span>
        </div>
        <h3>{{ item.title }}</h3>
        <p>{{ item.desc }}</p>
      </div>
    </div>

    <div class="coach-grid">
      <article
        v-for="coach in pagedCoaches"
        :key="coach.id"
        class="coach-card"
        tabindex="0"
        @click="selectedCoach = coach"
        @keyup.enter="selectedCoach = coach"
      >
        <div class="coach-photo">
          <img :src="coach.photo" :alt="coach.name" loading="lazy" />
        </div>
        <div class="coach-info">
          <div class="coach-head">
            <h3>{{ coach.name }}</h3>
            <span class="coach-role">{{ coach.role }}</span>
          </div>
          <p class="coach-cred">{{ coach.credentials }}</p>
          <p class="coach-hl">{{ coach.highlight }}</p>
        </div>
      </article>
    </div>

    <PaginationBar
      v-if="filteredCoaches.length > PAGE_SIZE"
      v-model:page="currentPage"
      :total="filteredCoaches.length"
      :page-size="PAGE_SIZE"
      unit="位教练"
    />

    <Teleport to="body">
      <div v-if="selectedCoach" class="sd-modal-mask" @click.self="selectedCoach = null">
        <div class="coach-dialog" role="dialog" aria-modal="true" :aria-label="`${selectedCoach.name}履历`">
          <button type="button" class="sd-close-btn" aria-label="关闭" @click="selectedCoach = null">✕</button>
          <div class="coach-dialog-top">
            <img :src="selectedCoach.photo" :alt="selectedCoach.name" />
            <div>
              <h3>{{ selectedCoach.name }}</h3>
              <p class="coach-dialog-role">{{ selectedCoach.role }}</p>
              <p class="coach-dialog-cred">{{ selectedCoach.credentials }}</p>
            </div>
          </div>
          <div class="coach-dialog-body">
            <h4>主要带训成绩与履历</h4>
            <ul>
              <li v-for="(item, idx) in selectedCoach.achievements" :key="idx">{{ item }}</li>
            </ul>
          </div>
          <div class="coach-dialog-foot">
            <button type="button" class="btn-ghost" @click="selectedCoach = null; emit('openSummerPdf')">
              查阅夏令营招生简章 PDF
            </button>
            <button type="button" class="btn-primary" @click="handleConsult(selectedCoach)">
              咨询带训班型
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.sd-section {
  scroll-margin-top: 144px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.sd-sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--ink);
}
.sd-sec-head h2 {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
}
.sd-seg {
  display: flex;
  gap: 6px;
}
.sd-seg button {
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  background: #fff;
  color: var(--ink-2);
  font-size: 13.5px;
  font-weight: 600;
}
.sd-seg button.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.faculty-summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.faculty-stat-box {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 18px 20px;
}
.faculty-stat-num {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 6px;
}
.faculty-stat-num strong {
  font-size: 28px;
  font-weight: 800;
  color: var(--primary);
  line-height: 1.1;
}
.faculty-stat-num span {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
}
.faculty-stat-box h3 {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 4px;
}
.faculty-stat-box p {
  font-size: 13.5px;
  color: var(--ink-2);
  line-height: 1.6;
}

.coach-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.coach-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  min-height: 164px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.coach-card:hover {
  border-color: var(--primary);
  box-shadow: var(--shadow-sm);
}
.coach-photo {
  background: #edf2f0;
  height: 100%;
}
.coach-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
}
.coach-info {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.coach-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.coach-head h3 {
  font-size: 16.5px;
  font-weight: 800;
  color: var(--ink);
}
.coach-role {
  font-size: 12px;
  color: var(--primary);
  font-weight: 600;
  white-space: nowrap;
}
.coach-cred {
  font-size: 12.5px;
  color: var(--ink-3);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.coach-hl {
  font-size: 13px;
  color: var(--ink-2);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sd-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 38, 31, 0.56);
  display: grid;
  place-items: center;
  padding: 24px;
}
.coach-dialog {
  position: relative;
  width: min(640px, 100%);
  max-height: 84vh;
  background: #fff;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  padding: 24px 26px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}
.sd-close-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  background: #fff;
  color: var(--ink-2);
  font-size: 14px;
}
.sd-close-btn:hover {
  background: var(--surface-soft);
  color: var(--ink);
}
.coach-dialog-top {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}
.coach-dialog-top img {
  width: 104px;
  height: 140px;
  object-fit: cover;
  object-position: top center;
  border-radius: 2px;
  border: 1px solid var(--line);
}
.coach-dialog-top h3 {
  font-size: 21px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 4px;
}
.coach-dialog-role {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 6px;
}
.coach-dialog-cred {
  font-size: 13.5px;
  color: var(--ink-2);
  line-height: 1.55;
}
.coach-dialog-body {
  overflow-y: auto;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}
.coach-dialog-body h4 {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 8px;
}
.coach-dialog-body ul {
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.6;
}
.coach-dialog-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
</style>
