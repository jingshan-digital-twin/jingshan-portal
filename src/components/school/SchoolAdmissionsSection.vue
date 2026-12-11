<script setup lang="ts">
import { ref } from 'vue'
import SchoolSurroundingSection from './SchoolSurroundingSection.vue'
import {
  ADMISSIONS_2026_CONDITIONS,
  ADMISSIONS_2026_FEES,
  ADMISSIONS_2026_PLAN,
  SCHOOL_BASIC,
  SUMMER_CAMP,
} from '../../data/schoolProfile'

const emit = defineEmits<{
  openAdmissionsPdf: []
  openSummerPdf: []
  openNav: []
  openInquiry: [topic: string]
}>()

const activeTab = ref<'regular' | 'summer'>('regular')
</script>

<template>
  <section id="school-admissions" class="sd-section">
    <header class="sd-sec-head">
      <h2>报名咨询与校区位置</h2>
      <div class="sd-seg" role="tablist" aria-label="招生项目切换">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'regular'"
          :class="{ active: activeTab === 'regular' }"
          @click="activeTab = 'regular'"
        >
          2026年全日制招生
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'summer'"
          :class="{ active: activeTab === 'summer' }"
          @click="activeTab = 'summer'"
        >
          夏令营招生
        </button>
      </div>

    </header>

    <!-- 2026年全日制招生 -->
    <div v-if="activeTab === 'regular'" class="ad-grid">
      <div class="ad-card">
        <div class="ad-card-head">
          <h3>2026年招生计划</h3>
          <button type="button" class="link-btn" @click="emit('openAdmissionsPdf')">查看招生简章 PDF</button>
        </div>

        <div class="stage-list">
          <div v-for="stage in ADMISSIONS_2026_PLAN" :key="stage.stage" class="stage-block">
            <div class="stage-title">
              <strong>{{ stage.stage }}</strong>
              <span>{{ stage.total }} 名</span>
            </div>
            <div class="grade-row">
              <div v-for="g in stage.grades" :key="g.grade" class="grade-cell">
                <span>{{ g.grade }}</span>
                <strong>{{ g.count }}</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="cond-block">
          <h4>报名条件</h4>
          <ul>
            <li v-for="(cond, idx) in ADMISSIONS_2026_CONDITIONS" :key="idx">{{ cond }}</li>
          </ul>
        </div>
      </div>

      <div class="ad-card">
        <div class="ad-card-head">
          <h3>训练班制与收费标准</h3>
        </div>

        <table class="sd-table">
          <thead>
            <tr>
              <th>训练班制</th>
              <th>小组人数</th>
              <th>收费标准</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in ADMISSIONS_2026_FEES" :key="row.name">
              <td class="td-strong">{{ row.name }}</td>
              <td>{{ row.groupSize }}</td>
              <td class="td-price">{{ row.fee }}</td>
              <td class="td-muted">{{ row.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 夏令营招生 -->
    <div v-else class="winter-wrap">
      <div class="ad-card">
        <div class="ad-card-head">
          <h3>夏令营招生排期与班型费用</h3>
          <div class="ad-head-links">
            <button type="button" class="link-btn" @click="emit('openSummerPdf')">在线预览 PDF 简章</button>
            <a :href="SUMMER_CAMP.pdfUrl" target="_blank" rel="noopener noreferrer" class="link-btn">
              新窗口打开 PDF ↗
            </a>
          </div>
        </div>

        <div class="terms-row">
          <div v-for="term in SUMMER_CAMP.terms" :key="term.label" class="term-box">
            <strong>{{ term.label }}</strong>
            <span>{{ term.training }}</span>
            <span class="term-sub">{{ term.checkin }}</span>
          </div>
        </div>

        <table class="sd-table">
          <thead>
            <tr>
              <th>班型</th>
              <th>招生对象</th>
              <th>训练安排</th>
              <th>每期时长</th>
              <th>费用</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="track in SUMMER_CAMP.tracks" :key="track.name">
              <td class="td-strong">{{ track.name }}</td>
              <td>{{ track.audience }}</td>
              <td>{{ track.schedule }}</td>
              <td>{{ track.totalHours }}</td>
              <td class="td-price">¥{{ track.price }}/人/期</td>
            </tr>
          </tbody>
        </table>

        <div class="winter-bottom-grid">
          <div class="cond-block">
            <h4>课程安排与赛事衔接</h4>
            <ul>
              <li v-for="mod in SUMMER_CAMP.dailyModules" :key="mod.module">
                <strong>{{ mod.module }}（{{ mod.duration }}）</strong>：{{ mod.detail }}
              </li>
            </ul>
          </div>
          <div class="cond-block">
            <h4>招生说明、食宿与退费规则</h4>
            <ul>
              <li v-for="(tip, i) in SUMMER_CAMP.discounts" :key="i">{{ tip }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 学校真实位置与周边业态 + 报名咨询与预登记 -->
    <div id="school-location" class="location-contact-stack">
      <SchoolSurroundingSection @open-nav="emit('openNav')" />

      <div class="ad-card contact-card">
        <div class="ad-card-head">
          <h3>报名咨询与预登记</h3>
          <button type="button" class="btn-ghost btn-sm" @click="emit('openInquiry', '招生与实地探校预约')">
            在线咨询
          </button>
        </div>

        <div class="contact-body-grid">
          <div class="contact-col">
            <div class="hotline-bar">
              <div>
                <span class="hotline-label">招生热线</span>
                <a class="hotline-val" :href="`tel:${SCHOOL_BASIC.hotline.replace(/-/g, '')}`">{{ SCHOOL_BASIC.hotline }}</a>
              </div>
              <span class="hotline-time">{{ SCHOOL_BASIC.hotlineHours }}</span>
            </div>

            <dl class="teacher-list">
              <div v-for="c in SUMMER_CAMP.contacts" :key="c.name" class="teacher-row">
                <dt>{{ c.role }}</dt>
                <dd>
                  <span>{{ c.name }}</span>
                  <a :href="`tel:${c.tel}`">{{ c.phone }}</a>
                </dd>
              </div>
            </dl>
          </div>

          <div class="qr-row">
            <img :src="SCHOOL_BASIC.registrationQr" alt="湖北省网球学校2026年预招生登记二维码" />
            <div>
              <strong>2026年预招生登记</strong>
              <p>微信扫码填写报名信息</p>
              <div class="qr-doc-links">
                <button type="button" class="link-btn" @click="emit('openAdmissionsPdf')">2026招生简章 PDF</button>
                <button type="button" class="link-btn" @click="emit('openSummerPdf')">夏令营招生 PDF</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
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

.ad-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 16px;
}
.ad-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ad-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ad-card-head h3 {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
}
.ad-head-links {
  display: flex;
  align-items: center;
  gap: 14px;
}
.link-btn {
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--primary);
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
}
.link-btn:hover {
  text-decoration: underline;
}
.btn-sm {
  height: 34px;
  padding: 0 14px;
  font-size: 13px;
}

.stage-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.stage-block {
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 10px 12px;
  background: var(--surface-soft);
}
.stage-title {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  margin-bottom: 8px;
}
.stage-title span {
  color: var(--primary);
  font-weight: 700;
}
.grade-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.grade-cell {
  background: #fff;
  border: 1px solid var(--line);
  padding: 6px 10px;
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}
.grade-cell span {
  color: var(--ink-2);
}

.cond-block {
  background: var(--surface-soft);
  border: 1px solid var(--line);
  padding: 12px 14px;
}
.cond-block h4 {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 6px;
}
.cond-block ul {
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13.2px;
  color: var(--ink-2);
  line-height: 1.6;
}

.sd-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
.sd-table th {
  text-align: left;
  padding: 10px 12px;
  background: var(--surface-soft);
  color: var(--ink-2);
  font-weight: 700;
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line-strong);
}
.sd-table td {
  padding: 11px 12px;
  border-bottom: 1px solid var(--line);
}
.td-strong {
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
}
.td-price {
  font-weight: 800;
  color: var(--primary);
  white-space: nowrap;
}
.td-muted {
  color: var(--ink-3);
  font-size: 12.8px;
}

.terms-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.term-box {
  border: 1px solid var(--line);
  background: var(--surface-soft);
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}
.term-box strong {
  color: var(--primary);
  white-space: nowrap;
}
.term-sub {
  margin-left: auto;
  font-size: 12.5px;
  color: var(--ink-3);
}
.winter-bottom-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.location-contact-stack {
  scroll-margin-top: 150px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.contact-body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 20px;
  align-items: center;
}
.contact-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hotline-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: var(--surface-soft);
  border: 1px solid var(--line);
}
.hotline-label {
  display: block;
  font-size: 12px;
  color: var(--ink-3);
}
.hotline-val {
  font-size: 24px;
  font-weight: 800;
  color: var(--primary);
  text-decoration: none;
}
.hotline-time {
  font-size: 12.5px;
  color: var(--ink-3);
}

.teacher-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.teacher-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--line);
  font-size: 13.5px;
}
.teacher-row dt {
  color: var(--ink-3);
}
.teacher-row dd {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: var(--ink);
  font-weight: 600;
}
.teacher-row dd a {
  color: var(--primary);
  font-weight: 700;
  text-decoration: none;
}
.teacher-row dd a:hover {
  text-decoration: underline;
}

.qr-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--surface-soft);
  border: 1px solid var(--line);
  border-radius: 3px;
}
.qr-row img {
  width: 108px;
  height: 108px;
  border: 1px solid var(--line);
  padding: 4px;
  background: #fff;
  flex-shrink: 0;
}
.qr-row strong {
  display: block;
  font-size: 15px;
  color: var(--ink);
  margin-bottom: 4px;
}
.qr-row p {
  font-size: 13px;
  color: var(--ink-3);
  margin-bottom: 8px;
}
.qr-doc-links {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}
@media (max-width: 800px) {
  .ad-grid, .contact-body-grid, .winter-bottom-grid { grid-template-columns: minmax(0, 1fr); }
  .ad-card { min-width: 0; overflow-x: auto; padding: 14px; }
  .ad-card-head, .sd-sec-head { flex-wrap: wrap; }
  .terms-row { grid-template-columns: minmax(0, 1fr); }
  .sd-table td { white-space: normal; }
}
</style>
