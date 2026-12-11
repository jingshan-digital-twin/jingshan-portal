<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { FILING_STATUS_META, MATERIAL_DEFINITIONS } from './eventFilingConstants'
import { countUploadedMaterials } from './eventFilingStore'
import type { EventFilingRecord } from './eventFilingTypes'

const props = defineProps<{
  record: EventFilingRecord | null
}>()

const emit = defineEmits<{
  close: []
  viewRecords: []
  newFiling: []
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.record) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="record" class="modal-backdrop ef-receipt-backdrop" @click.self="emit('close')">
      <div class="ef-receipt-card" role="dialog" aria-modal="true" aria-labelledby="ef-receipt-title">
        <button type="button" class="ef-receipt-close" aria-label="关闭弹窗" @click="emit('close')">✕</button>

        <div class="ef-receipt-hero">
          <div class="ef-receipt-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 id="ef-receipt-title">赛事申报已提交</h2>
          <p>申报资料已受理并存档，可在“我的申报记录”或个人中心随时查阅与补正</p>
        </div>

        <div class="ef-receipt-body">
          <div class="ef-receipt-top">
            <span class="tag" :class="FILING_STATUS_META[record.status].tagClass">
              {{ FILING_STATUS_META[record.status].label }}
            </span>
            <span class="ef-receipt-code">申报编号 {{ record.code }}</span>
          </div>

          <h3 class="ef-receipt-name">{{ record.form.eventName }}</h3>

          <dl class="ef-receipt-dl">
            <div>
              <dt>比赛地点</dt>
              <dd>{{ record.form.venue || '—' }}</dd>
            </div>
            <div>
              <dt>比赛日期</dt>
              <dd>{{ record.form.startDate }} 至 {{ record.form.endDate }}</dd>
            </div>
            <div>
              <dt>主办 / 承办</dt>
              <dd>{{ record.form.host }} / {{ record.form.organizer }}</dd>
            </div>
            <div>
              <dt>申报联系人</dt>
              <dd>{{ record.form.contact }} · {{ record.form.phone }}</dd>
            </div>
            <div>
              <dt>报备材料</dt>
              <dd>
                已上传 {{ countUploadedMaterials(record.form) }} / {{ MATERIAL_DEFINITIONS.length }} 项
                <template v-if="record.form.activities.length > 0">
                  · 附属保障 {{ record.form.activities.length }} 项
                </template>
              </dd>
            </div>
            <div>
              <dt>提交时间</dt>
              <dd>{{ record.submittedAt || record.updatedAt }}（第 {{ record.revision }} 版）</dd>
            </div>
          </dl>
        </div>

        <div class="ef-receipt-actions">
          <button type="button" class="btn-ghost" @click="emit('newFiling')">继续申报新赛事</button>
          <button type="button" class="btn-primary" @click="emit('viewRecords')">查看我的申报记录</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ef-receipt-backdrop {
  z-index: 1150;
}

.ef-receipt-card {
  position: relative;
  width: min(520px, 94vw);
  background: #ffffff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--line);
}

.ef-receipt-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ef-receipt-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.ef-receipt-hero {
  background: linear-gradient(135deg, #0b5d42, #0f8660);
  color: #ffffff;
  padding: 24px 24px 20px;
  text-align: center;
}

.ef-receipt-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  border: 1.5px solid rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ef-receipt-hero h2 {
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 4px;
}

.ef-receipt-hero p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
}

.ef-receipt-body {
  padding: 18px 22px;
}

.ef-receipt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.ef-receipt-code {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.ef-receipt-name {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 12px;
}

.ef-receipt-dl {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius-xs);
  background: var(--surface-soft);
  border: 1px solid var(--line);
}

.ef-receipt-dl > div {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  gap: 10px;
  font-size: 13.5px;
}

.ef-receipt-dl dt {
  color: var(--ink-3);
  font-weight: 600;
}

.ef-receipt-dl dd {
  color: var(--ink);
  font-weight: 600;
  word-break: break-word;
}

.ef-receipt-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 22px 20px;
}

@media (max-width: 520px) {
  .ef-receipt-actions {
    flex-direction: column;
  }
}
</style>
