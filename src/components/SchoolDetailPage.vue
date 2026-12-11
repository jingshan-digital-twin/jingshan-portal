<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import SchoolRegistrationBanner from './school/SchoolRegistrationBanner.vue'
import SchoolAdmissionsSection from './school/SchoolAdmissionsSection.vue'
import SchoolHonorsGallery from './school/SchoolHonorsGallery.vue'
import SchoolFeaturesBoard from './school/SchoolFeaturesBoard.vue'
import SchoolFacultySection from './school/SchoolFacultySection.vue'
import SchoolSurroundingSection from './school/SchoolSurroundingSection.vue'
import {
  SCHOOL_BASIC,
  SCHOOL_FACILITIES,
  SCHOOL_GALLERY,
  SCHOOL_INTRO_PARAGRAPHS,
  SCHOOL_MEDAL_STATS,
  SCHOOL_MILESTONES,
  SCHOOL_PROFILE_FACTS,
  SCHOOL_QUALIFICATIONS,
  SCHOOL_RESOURCE_DIGESTS,
  SCHOOL_SIX_TIERS,
  SCHOOL_TALENT_STATS,
} from '../data/schoolProfile'
import { usePortalStore } from '../store/usePortalStore'

const { closeDetailPage, openActionModal, openDetailPage, openNavigation } = usePortalStore()

const SECTIONS = [
  { id: 'school-intro', label: '学校简介' },
  { id: 'school-faculty', label: '师资力量' },
  { id: 'school-features', label: '办学特色' },
  { id: 'school-honors', label: '荣誉成绩' },
  { id: 'school-admissions', label: '报名咨询' },
] as const

type SectionId = typeof SECTIONS[number]['id']
const activeSection = ref<SectionId>('school-intro')
const activePhotoIdx = ref(0)
const activePdf = ref<{ title: string; summary: string; url: string; fileName: string } | null>(null)

const currentPhoto = computed(() => SCHOOL_GALLERY[activePhotoIdx.value] ?? SCHOOL_GALLERY[0]!)

function changePhoto(step: -1 | 1) {
  const count = SCHOOL_GALLERY.length
  activePhotoIdx.value = (activePhotoIdx.value + step + count) % count
}

async function selectSection(id: SectionId, focusTab = false) {
  activeSection.value = id
  await nextTick()
  const tab = document.getElementById(`tab-${id}`)
  if (focusTab) tab?.focus({ preventScroll: true })
  tab?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  window.scrollTo({ top: 0, behavior: 'instant' })
}

function moveTab(event: KeyboardEvent, index: number) {
  const count = SECTIONS.length
  const target = { ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1 }[event.key]
  if (target === undefined) return
  event.preventDefault()
  selectSection(SECTIONS[target]!.id, true)
}

async function showCampusLocation() {
  await selectSection('school-intro')
  document.getElementById('school-location')?.scrollIntoView({ block: 'start' })
}

function openPdfModal(title: string, summary: string, url: string, fileName: string) {
  activePdf.value = { title, summary, url, fileName }
}

function openSummerCampPdf() {
  const doc = SCHOOL_RESOURCE_DIGESTS[0]!
  openPdfModal(doc.title, doc.summary, doc.pdfUrl!, doc.fileName!)
}

function openAdmissionsPdf() {
  const doc = SCHOOL_RESOURCE_DIGESTS[1]!
  openPdfModal(doc.title, doc.summary, doc.pdfUrl!, doc.fileName!)
}

function openSchoolNav() {
  openNavigation({
    placeName: SCHOOL_BASIC.name,
    address: SCHOOL_BASIC.address,
    phone: SCHOOL_BASIC.hotline,
    lng: SCHOOL_BASIC.lng,
    lat: SCHOOL_BASIC.lat,
    distance: '城区直达',
    driveMin: '约 8 分钟',
    tip: '紧邻中农储商业综合体与京山国际网球中心，08:30–17:30 开放招生咨询与探校预约',
  })
}

function openInquiry(topic = '招生与探校咨询') {
  openActionModal({
    type: 'inquiry',
    title: `${SCHOOL_BASIC.name} · ${topic}`,
    subtitle: '支持小学/初中/高中特长生选拔、夏令营招生报名及实地探校预约',
    submitLabel: '提交咨询',
  })
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activePdf.value) {
    activePdf.value = null
  }
}

onMounted(() => {
  document.title = '湖北省网球学校 - 京山网球'
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="sd-page">
    <!-- 顶部吸顶栏目导航 -->
    <nav class="sd-subnav" aria-label="学校详情栏目导航">
      <div class="container sd-subnav-inner">
        <div class="sd-subnav-left">
          <button type="button" class="btn-ghost sd-back-btn" @click="closeDetailPage">返回</button>
          <span class="sd-sep" aria-hidden="true" />
          <strong class="sd-brand-title">{{ SCHOOL_BASIC.name }}</strong>
        </div>

        <div class="sd-tabs" role="tablist">
          <button
            v-for="(sec, index) in SECTIONS"
            :id="`tab-${sec.id}`"
            aria-controls="school-panel"
            :tabindex="activeSection === sec.id ? 0 : -1"
            @keydown="moveTab($event, index)"
            :key="sec.id"
            type="button"
            role="tab"
            :aria-selected="activeSection === sec.id"
            class="sd-tab"
            :class="{ active: activeSection === sec.id }"
            @click="selectSection(sec.id)"
          >
            {{ sec.label }}
          </button>
        </div>

        <div class="sd-subnav-right">
          <button type="button" class="btn-ghost sd-nav-btn" @click="showCampusLocation">
            校区位置
          </button>
          <button type="button" class="btn-primary sd-nav-btn" @click="openSchoolNav">
            导航到校
          </button>
        </div>
      </div>
    </nav>

    <main class="container sd-main">
      <div id="school-panel" role="tabpanel" :aria-labelledby="`tab-${activeSection}`" class="sd-panel">
      <!-- 首屏：全景图 + 关键信息 -->
      <section v-if="activeSection === 'school-intro'" class="sd-hero">
        <div class="sd-hero-media">
          <img :src="currentPhoto.src" :alt="currentPhoto.caption" />
          <div class="sd-hero-overlay">
            <div class="sd-hero-text">
              <h1>{{ SCHOOL_BASIC.name }}</h1>
              <p>{{ SCHOOL_BASIC.nature }} · {{ SCHOOL_BASIC.motto }}</p>
              <div class="sd-hero-actions">
                <button type="button" class="btn-primary" @click="openSummerCampPdf">夏令营招生简章 PDF</button>
                <button type="button" class="sd-outline-btn" @click="openAdmissionsPdf">2026年招生简章 PDF</button>
              </div>
            </div>

            <div class="sd-gallery-bar" aria-label="切换校园图片">
              <button
                v-for="(photo, idx) in SCHOOL_GALLERY"
                :key="photo.id"
                type="button"
                class="sd-thumb"
                :class="{ active: idx === activePhotoIdx }"
                :aria-pressed="idx === activePhotoIdx"
                :title="photo.label"
                @click="activePhotoIdx = idx"
              >
                <img :src="photo.src" :alt="photo.label" />
              </button>
            </div>
          </div>
          <button class="gallery-arrow previous" type="button" aria-label="上一张校园图片" @click="changePhoto(-1)">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-6 7 6 7" /></svg>
          </button>
          <button class="gallery-arrow next" type="button" aria-label="下一张校园图片" @click="changePhoto(1)">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l6 7-6 7" /></svg>
          </button>
        </div>

        <SchoolRegistrationBanner
          @view-admissions="selectSection('school-admissions', true)"
          @consult="openInquiry()"
        />
      </section>

      <!-- 1. 学校简介 -->
      <section v-if="activeSection === 'school-intro'" id="school-intro" class="sd-section">
        <header class="sd-sec-head">
          <h2>学校简介</h2>
        </header>

        <div class="intro-layout">
          <div class="sd-card intro-text">
            <p v-for="(para, idx) in SCHOOL_INTRO_PARAGRAPHS" :key="idx">{{ para }}</p>
          </div>

          <aside class="sd-card intro-facts">
            <h3>学校概况</h3>
            <dl class="facts-dl">
              <div v-for="fact in SCHOOL_PROFILE_FACTS" :key="fact.label" class="facts-row">
                <dt>{{ fact.label }}</dt>
                <dd>{{ fact.value }}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <div class="facility-grid">
          <article v-for="fac in SCHOOL_FACILITIES" :key="fac.title" class="facility-card">
            <div class="facility-img">
              <img :src="fac.photo" :alt="fac.title" loading="lazy" />
            </div>
            <div class="facility-body">
              <h3>{{ fac.title }}</h3>
              <p>{{ fac.desc }}</p>
            </div>
          </article>
        </div>

        <div id="school-location" class="school-location-anchor">
          <SchoolSurroundingSection @open-nav="openSchoolNav" />
        </div>
      </section>

      <!-- 2. 师资力量（独立组件 + 统一分页） -->
      <SchoolFacultySection
        v-if="activeSection === 'school-faculty'"
        @consult-coach="openInquiry(`咨询 ${$event} 所在带训组别`)"
        @open-summer-pdf="openSummerCampPdf"
      />

      <!-- 3. 办学特色 -->
      <section v-if="activeSection === 'school-features'" id="school-features" class="sd-section">
        <header class="sd-sec-head">
          <h2>办学特色</h2>
        </header>

        <div class="sd-card tier-card">
          <h3>六级进阶培养体系</h3>
          <div class="tier-grid">
            <div v-for="tier in SCHOOL_SIX_TIERS" :key="tier.name" class="tier-item">
              <div class="tier-head">
                <strong>{{ tier.name }}</strong>
                <span>{{ tier.groupSize }}</span>
              </div>
              <p class="tier-hours">每周训练 {{ tier.weeklyTrainingHours }} 小时</p>
              <p class="tier-desc">{{ tier.target }}</p>
              <div class="tier-fee">{{ tier.feeLabel }}</div>
            </div>
          </div>
        </div>

        <SchoolFeaturesBoard />
      </section>

      <!-- 4. 荣誉成绩 -->
      <section v-if="activeSection === 'school-honors'" id="school-honors" class="sd-section">
        <header class="sd-sec-head">
          <h2>荣誉成绩</h2>
        </header>

        <div class="sd-card honors-stats-card">
          <div class="medal-grid">
            <div v-for="m in SCHOOL_MEDAL_STATS" :key="m.label" class="medal-box">
              <span>{{ m.label }}</span>
              <div>
                <strong>{{ m.value }}</strong>
                <small>{{ m.unit }}</small>
              </div>
            </div>
          </div>
          <div class="talent-grid">
            <div v-for="t in SCHOOL_TALENT_STATS" :key="t.label" class="talent-box">
              <strong>{{ t.value }}<small>{{ t.unit }}</small></strong>
              <span>{{ t.label }}</span>
            </div>
          </div>
        </div>

        <SchoolHonorsGallery />

        <div class="honors-two-col">
          <div class="sd-card">
            <h3>荣誉资质</h3>
            <ul class="qual-list">
              <li v-for="q in SCHOOL_QUALIFICATIONS" :key="q.title">
                <strong>{{ q.title }}</strong>
                <span>{{ q.org }}</span>
              </li>
            </ul>
          </div>

          <div class="sd-card">
            <h3>代表性成绩与赛事交流</h3>
            <div class="milestone-list">
              <article v-for="ms in SCHOOL_MILESTONES" :key="ms.title" class="milestone-row">
                <div class="milestone-top">
                  <strong>{{ ms.title }}</strong>
                  <button
                    v-if="ms.articleId"
                    type="button"
                    class="sd-link-btn"
                    @click="openDetailPage({ kind: 'news', articleId: ms.articleId })"
                  >
                    查看报道 ↗
                  </button>
                </div>
                <p>{{ ms.desc }}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. 报名咨询 -->
      <SchoolAdmissionsSection
        v-if="activeSection === 'school-admissions'"
        @open-admissions-pdf="openAdmissionsPdf"
        @open-summer-pdf="openSummerCampPdf"
        @open-inquiry="openInquiry"
      />
      </div>
    </main>

    <!-- 站内 PDF 预览弹窗 -->
    <Teleport to="body">
      <div v-if="activePdf" class="pdf-mask" @click.self="activePdf = null">
        <div class="pdf-dialog" role="dialog" aria-modal="true" :aria-label="activePdf.title">
          <header class="pdf-head">
            <h3>{{ activePdf.title }}</h3>
            <div class="pdf-tools">
              <a :href="activePdf.url" target="_blank" rel="noopener noreferrer" class="btn-ghost pdf-btn">
                新窗口打开 ↗
              </a>
              <a :href="activePdf.url" :download="activePdf.fileName" class="btn-primary pdf-btn">
                下载 PDF
              </a>
              <button type="button" class="pdf-close" aria-label="关闭" @click="activePdf = null">✕</button>
            </div>
          </header>
          <iframe :src="activePdf.url" :title="activePdf.title" class="pdf-frame" />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.sd-page {
  background: var(--bg);
  min-height: calc(100vh - 76px);
  padding-bottom: 56px;
}

.sd-subnav {
  position: sticky;
  top: 76px;
  z-index: 400;
  background: #fff;
  border-bottom: 1px solid var(--line-strong);
}
.sd-subnav-inner {
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.sd-subnav-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sd-back-btn,
.sd-nav-btn {
  height: 34px;
  padding: 0 14px;
  font-size: 13.5px;
}
.sd-sep {
  width: 1px;
  height: 20px;
  background: var(--line-strong);
}
.sd-brand-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
}
.sd-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}
.sd-tab {
  height: 54px;
  padding: 0 16px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--ink-2);
  font-size: 14.5px;
  font-weight: 600;
}
.sd-tab:hover {
  color: var(--primary);
}
.sd-tab.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: 700;
}
.sd-subnav-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sd-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
.sd-main {
  padding-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 36px;
}

/* 首屏 */
.sd-hero-media {
  position: relative;
  height: 410px;
  border: 1px solid var(--line);
  border-bottom: 0;
  border-radius: 4px 4px 0 0;
  overflow: hidden;
  background: #102a20;
}
.sd-hero-media > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sd-hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 30, 22, 0.1) 20%, rgba(10, 30, 22, 0.82) 100%);
  padding: 26px 28px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}
.sd-hero-text {
  color: #fff;
  max-width: 700px;
}
.sd-hero-text h1 {
  font-size: 36px;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 8px;
}
.sd-hero-text p {
  font-size: 15.5px;
  color: rgba(255, 255, 255, 0.92);
  margin-bottom: 18px;
}
.sd-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.sd-outline-btn {
  height: 40px;
  padding: 0 16px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: rgba(15, 38, 31, 0.48);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}
.sd-outline-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.gallery-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border: 1px solid #ffffff9c;
  border-radius: 50%;
  background: #102a20bf;
  color: white;
  display: grid;
  place-items: center;
  padding: 0;
  cursor: pointer;
}
.gallery-arrow svg { fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.gallery-arrow:hover, .gallery-arrow:focus-visible { background: var(--primary); }
.gallery-arrow.previous { left: 12px; }
.gallery-arrow.next { right: 12px; }
.sd-gallery-bar {
  display: flex;
  gap: 8px;
  background: rgba(10, 30, 22, 0.55);
  padding: 6px;
  border-radius: 4px;
}
.sd-thumb {
  width: 72px;
  height: 46px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 2px;
  overflow: hidden;
  opacity: 0.72;
}
.sd-thumb.active,
.sd-thumb:hover {
  opacity: 1;
  border-color: #fff;
}
.sd-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}


/* 通用章节 */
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
  padding-bottom: 12px;
  border-bottom: 2px solid var(--ink);
}
.sd-sec-head h2 {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
}
.sd-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 20px 22px;
}
.sd-card h3 {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 12px;
}
.sd-link-btn {
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--primary);
  font-size: 13.5px;
  font-weight: 700;
}
.sd-link-btn:hover {
  text-decoration: underline;
}
/* 学校简介 */
.intro-layout {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 16px;
}
.intro-text {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.intro-text p {
  font-size: 15px;
  color: var(--ink-2);
  line-height: 1.85;
}
.facts-dl {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.facts-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--line);
  font-size: 13.8px;
}
.facts-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.facts-row dt {
  color: var(--ink-3);
  font-weight: 600;
}
.facts-row dd {
  color: var(--ink);
  font-weight: 600;
  margin: 0;
}

.facility-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.school-location-anchor {
  scroll-margin-top: 150px;
}
.facility-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.facility-img {
  height: 172px;
  background: #e6eeeb;
}
.facility-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.facility-body {
  padding: 14px 16px 16px;
}
.facility-body h3 {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 5px;
}
.facility-body p {
  font-size: 13.2px;
  color: var(--ink-2);
  line-height: 1.6;
}

/* 办学特色 */
.tier-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}
.tier-item {
  border: 1px solid var(--line);
  background: var(--surface-soft);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.tier-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
}
.tier-head strong {
  font-size: 15.5px;
  color: var(--ink);
}
.tier-head span {
  font-size: 11.5px;
  color: var(--ink-3);
}
.tier-hours {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}
.tier-desc {
  font-size: 12.5px;
  color: var(--ink-2);
  line-height: 1.55;
  flex: 1;
}
.tier-fee {
  padding-top: 6px;
  border-top: 1px dashed var(--line);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--primary);
}

/* 荣誉成绩 */
.honors-stats-card {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.medal-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.medal-box {
  background: var(--surface-soft);
  border: 1px solid var(--line);
  padding: 16px 20px;
}
.medal-box span {
  display: block;
  font-size: 13.5px;
  color: var(--ink-2);
  margin-bottom: 4px;
}
.medal-box strong {
  font-size: 32px;
  font-weight: 800;
  color: var(--primary);
  line-height: 1.1;
}
.medal-box small {
  margin-left: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-2);
}
.talent-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.talent-box {
  text-align: center;
  padding: 8px 6px;
}
.talent-box strong {
  display: block;
  font-size: 20px;
  font-weight: 800;
  color: var(--ink);
}
.talent-box small {
  margin-left: 2px;
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
}
.talent-box span {
  display: block;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--ink-3);
}

.honors-two-col {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 16px;
}
.qual-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.qual-list li {
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--line);
}
.qual-list li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.qual-list strong {
  display: block;
  font-size: 14.5px;
  color: var(--ink);
}
.qual-list span {
  display: block;
  margin-top: 2px;
  font-size: 12.5px;
  color: var(--ink-3);
}
.milestone-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.milestone-row {
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--line);
}
.milestone-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.milestone-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 4px;
}
.milestone-top strong {
  font-size: 14.5px;
  color: var(--ink);
}
.milestone-row p {
  font-size: 13.2px;
  color: var(--ink-2);
  line-height: 1.6;
}

/* PDF 预览弹窗 */
.pdf-mask {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 38, 31, 0.62);
  display: grid;
  place-items: center;
  padding: 20px;
}
.pdf-dialog {
  width: min(1120px, 96vw);
  height: min(88vh, 900px);
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.pdf-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line-strong);
  background: var(--surface-soft);
}
.pdf-head h3 {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
}
.pdf-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pdf-btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
  text-decoration: none;
}
.pdf-close {
  width: 32px;
  height: 32px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  background: #fff;
  color: var(--ink-2);
}
.pdf-frame {
  flex: 1;
  width: 100%;
  border: 0;
  background: #2f3533;
}
@media (max-width: 800px) {
  .sd-subnav { top: 0; }
  .gallery-arrow { top: 23%; }
  .sd-hero-overlay { flex-direction: column; align-items: stretch; justify-content: flex-end; padding: 16px; }
  .sd-gallery-bar { align-self: flex-start; max-width: 100%; overflow-x: auto; }
  .sd-thumb { flex: none; width: 48px; height: 32px; }
  .facility-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .intro-layout { grid-template-columns: minmax(0, 1fr); }
  .sd-subnav-inner {
    overflow-x: auto;
    white-space: nowrap;
    justify-content: flex-start;
    scrollbar-width: thin;
  }
  .sd-subnav-inner { height: auto; flex-wrap: wrap; gap: 4px; overflow: visible; padding-top: 6px; }
  .sd-tabs { order: 3; width: 100%; overflow-x: auto; }
  .sd-tab { height: 42px; flex: none; }
  .sd-brand-title { font-size: 14px; }
  .sd-subnav-left, .sd-subnav-right { gap: 5px; }
  .sd-nav-btn, .sd-back-btn { padding-inline: 8px; }
  .sd-tab { padding-inline: 10px; }
  .tier-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
