<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { usePortalStore } from '../../store/usePortalStore'
import { FILING_STATUS_META, MATERIAL_DEFINITIONS } from './eventFilingConstants'
import EventFilingActivitiesSection from './EventFilingActivitiesSection.vue'
import EventFilingBasicInfoSection from './EventFilingBasicInfoSection.vue'
import EventFilingDetailModal from './EventFilingDetailModal.vue'
import EventFilingMaterialsSection from './EventFilingMaterialsSection.vue'
import EventFilingReceiptModal from './EventFilingReceiptModal.vue'
import EventFilingRecordsList from './EventFilingRecordsList.vue'
import {
  cloneEventFilingForm,
  countUploadedMaterials,
  createEmptyEventFilingForm,
  useEventFilingStore,
} from './eventFilingStore'
import type { EventFilingFormData, EventFilingRecord } from './eventFilingTypes'
import { countRequiredBasicsCompleted, validateEventFiling } from './eventFilingValidation'

const { currentAccount, returnFromModulePage, switchModule, showToast } = usePortalStore()
const {
  getAccountFilings,
  getFilingById,
  upsertFiling,
  deleteFiling,
  requestedFilingTarget,
  consumeRequestedFilingTarget,
} = useEventFilingStore()

const activeView = ref<'form' | 'records'>('form')
const editingId = ref<string | null>(null)
const form = ref<EventFilingFormData>(createEmptyEventFilingForm(currentAccount.value.name))
const fieldErrors = ref<Record<string, string>>({})
const activityErrors = ref<Record<string, string>>({})
const materialError = ref('')
const summaryError = ref('')

const receiptRecord = ref<EventFilingRecord | null>(null)
const detailRecord = ref<EventFilingRecord | null>(null)
const formCardRef = ref<HTMLElement | null>(null)

const accountFilings = computed(() => getAccountFilings(currentAccount.value.id))
const editingRecord = computed(() => (editingId.value ? getFilingById(editingId.value) ?? null : null))
const basicsProgress = computed(() => countRequiredBasicsCompleted(form.value))
const uploadedMaterialCount = computed(() => countUploadedMaterials(form.value))

const headerBadge = computed(() => {
  if (!editingRecord.value) return { label: '待确认立项', cls: 'blue' }
  const meta = FILING_STATUS_META[editingRecord.value.status]
  return {
    label: `${meta.label}${editingRecord.value.revision > 1 ? ` · 第 ${editingRecord.value.revision} 版` : ''}`,
    cls: meta.tagClass,
  }
})

function clearErrors() {
  fieldErrors.value = {}
  activityErrors.value = {}
  materialError.value = ''
  summaryError.value = ''
}

function resetToNewForm() {
  editingId.value = null
  form.value = createEmptyEventFilingForm(currentAccount.value.name)
  clearErrors()
  activeView.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function loadRecordForEdit(record: EventFilingRecord) {
  detailRecord.value = null
  editingId.value = record.id
  form.value = cloneEventFilingForm(record.form)
  clearErrors()
  activeView.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function openRecordDetail(record: EventFilingRecord) {
  detailRecord.value = record
}

function handleSaveDraft() {
  clearErrors()
  if (!form.value.eventName.trim()) {
    fieldErrors.value = { eventName: '请至少填写赛事名称后再保存草稿' }
    summaryError.value = '请至少填写赛事名称后再保存草稿。'
    showToast('请至少填写赛事名称后再保存草稿')
    return
  }
  const saved = upsertFiling(currentAccount.value.id, form.value, false, editingId.value)
  editingId.value = saved.id
  showToast(`草稿已保存（${saved.code}），可在“我的申报记录”继续完善`)
}

async function handleSubmit() {
  const check = validateEventFiling(form.value)
  fieldErrors.value = check.fieldErrors
  activityErrors.value = check.activityErrors
  materialError.value = check.materialError
  summaryError.value = check.summary

  if (!check.valid) {
    showToast('请先完善标红的必填信息或申办材料')
    await nextTick()
    const firstErr = formCardRef.value?.querySelector('.is-invalid, .ef-inline-err, .ef-mat-alert')
    firstErr?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }

  const saved = upsertFiling(currentAccount.value.id, form.value, true, editingId.value)
  editingId.value = saved.id
  receiptRecord.value = saved
  showToast(`赛事申报已提交（${saved.code}），状态已更新为待确认立项`)
}

function handleDeleteDraft(record: EventFilingRecord) {
  deleteFiling(record.id)
  if (editingId.value === record.id) {
    resetToNewForm()
  }
  showToast(`已删除草稿「${record.form.eventName || record.code}」`)
}

function handleReceiptViewRecords() {
  const target = receiptRecord.value
  receiptRecord.value = null
  activeView.value = 'records'
  if (target) detailRecord.value = target
}

function handleReceiptNewFiling() {
  receiptRecord.value = null
  resetToNewForm()
}

function applyRequestedTarget() {
  const target = consumeRequestedFilingTarget()
  if (!target) return
  const rec = getFilingById(target.id)
  if (!rec) return
  if (target.mode === 'edit') {
    loadRecordForEdit(rec)
  } else {
    activeView.value = 'records'
    detailRecord.value = rec
  }
}

watch(requestedFilingTarget, () => applyRequestedTarget())

watch(
  () => currentAccount.value.id,
  () => {
    if (!editingId.value && !form.value.eventName.trim()) {
      form.value.contact = currentAccount.value.name
    }
  },
)

onMounted(() => {
  applyRequestedTarget()
})
</script>

<template>
  <section class="ef-page">
    <div class="ef-top-bar">
      <div class="ef-top-left">
        <button type="button" class="btn-ghost ef-back-btn" @click="returnFromModulePage()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>返回</span>
        </button>
        <span class="ef-top-sep" aria-hidden="true" />
        <div class="ef-crumb">
          <button type="button" class="ef-crumb-link" @click="switchModule(1)">首页总览</button>
          <span>/</span>
          <strong>赛事申报</strong>
        </div>
      </div>

      <div class="module-mode-bar ef-mode-tabs" role="group" aria-label="赛事申报视图切换">
        <button
          type="button"
          class="module-mode-btn"
          :aria-pressed="activeView === 'form'"
          @click="activeView = 'form'"
        >
          <span>{{ editingRecord ? '编辑申报资料' : '赛事申报填报' }}</span>
        </button>
        <button
          type="button"
          class="module-mode-btn"
          :aria-pressed="activeView === 'records'"
          @click="activeView = 'records'"
        >
          <span>我的申报记录</span>
          <span class="ef-tab-count">{{ accountFilings.length }}</span>
        </button>
      </div>
    </div>

    <form
      v-if="activeView === 'form'"
      ref="formCardRef"
      class="card ef-sheet"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <header class="ef-sheet-head">
        <div class="ef-sheet-title-wrap">
          <span class="ef-sheet-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="9" y1="13" x2="15" y2="13" />
              <line x1="9" y1="17" x2="13" y2="17" />
            </svg>
          </span>
          <div>
            <h1 class="ef-sheet-title">赛事申办与材料报备</h1>
            <p v-if="editingRecord" class="ef-editing-note">
              正在编辑申报单 {{ editingRecord.code }}（更新于 {{ editingRecord.updatedAt }}）
              <button type="button" class="ef-new-link" @click="resetToNewForm">切换为新建申报</button>
            </p>
          </div>
        </div>
        <span class="tag ef-status-tag" :class="headerBadge.cls">{{ headerBadge.label }}</span>
      </header>

      <div class="ef-sheet-body">
        <div v-if="summaryError" class="ef-summary-alert" role="alert">
          {{ summaryError }}
        </div>

        <EventFilingBasicInfoSection :form="form" :field-errors="fieldErrors" />

        <EventFilingActivitiesSection
          v-model="form.activities"
          :errors="activityErrors"
        />

        <EventFilingMaterialsSection
          v-model="form.materials"
          :required-error="materialError"
          @notify="showToast($event)"
        />
      </div>

      <footer class="ef-sheet-foot">
        <div class="ef-foot-status">
          <span>必填信息 {{ basicsProgress.done }} / {{ basicsProgress.total }} 项</span>
          <span class="ef-foot-sep">·</span>
          <span>分类材料已上传 {{ uploadedMaterialCount }} / {{ MATERIAL_DEFINITIONS.length }} 项</span>
        </div>

        <div class="ef-foot-actions">
          <button type="button" class="btn-ghost" @click="resetToNewForm">
            {{ editingRecord ? '取消编辑' : '重置表单' }}
          </button>
          <button type="button" class="btn-ghost ef-draft-btn" @click="handleSaveDraft">
            保存草稿
          </button>
          <button type="submit" class="btn-primary ef-submit-btn">
            {{ editingRecord?.status === 'submitted' ? '提交更新材料' : '提交赛事申报' }}
          </button>
        </div>
      </footer>
    </form>

    <EventFilingRecordsList
      v-else
      :records="accountFilings"
      @view="openRecordDetail"
      @edit="loadRecordForEdit"
      @delete-draft="handleDeleteDraft"
      @create-new="resetToNewForm"
    />

    <EventFilingReceiptModal
      :record="receiptRecord"
      @close="receiptRecord = null"
      @view-records="handleReceiptViewRecords"
      @new-filing="handleReceiptNewFiling"
    />

    <EventFilingDetailModal
      :record="detailRecord"
      @close="detailRecord = null"
      @edit="loadRecordForEdit"
      @notify="showToast($event)"
    />
  </section>
</template>

<style scoped>
.ef-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 12px;
}

.ef-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.ef-top-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ef-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  font-size: 13.5px;
}

.ef-top-sep {
  width: 1px;
  height: 18px;
  background: var(--line-strong);
}

.ef-crumb {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--ink-3);
}

.ef-crumb-link {
  border: none;
  background: transparent;
  color: var(--ink-2);
  font-size: 13.5px;
  padding: 0;
}

.ef-crumb-link:hover {
  color: var(--primary);
}

.ef-crumb strong {
  color: var(--ink);
  font-weight: 700;
}

.ef-mode-tabs {
  margin: 0;
  width: auto;
}

.ef-tab-count {
  font-size: 12px;
  font-weight: 800;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--primary-light);
  color: var(--primary-dark);
}

.ef-sheet {
  background: #ffffff;
  border: 1px solid var(--line);
  border-radius: 6px;
  overflow: visible;
  box-shadow: var(--shadow-sm);
}

.ef-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 26px;
  border-bottom: 1px solid var(--line);
  border-radius: 6px 6px 0 0;
  background: linear-gradient(180deg, #f7fbf9 0%, #ffffff 100%);
}

.ef-sheet-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ef-sheet-mark {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  background: var(--primary-light);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ef-sheet-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.25;
}

.ef-editing-note {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--ink-3);
}

.ef-new-link { border: none; background: transparent; color: var(--primary); font-size: 12.5px; font-weight: 700; margin-left: 8px; padding: 0; }
.ef-new-link:hover { text-decoration: underline; }
.ef-status-tag { padding: 4px 12px; font-size: 12.5px; }
.ef-sheet-body { padding: 22px 26px 26px; display: flex; flex-direction: column; gap: 20px; }
.ef-summary-alert { padding: 10px 14px; border-radius: var(--radius-xs); background: var(--red-soft); border: 1px solid #f4c2c6; color: var(--red); font-size: 13.5px; font-weight: 700; }
.ef-sheet-foot { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding: 16px 26px; border-top: 1px solid var(--line); border-radius: 0 0 6px 6px; background: var(--surface-soft); }
.ef-foot-status { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 600; }
.ef-foot-sep { color: var(--ink-3); }
.ef-foot-actions { display: flex; align-items: center; gap: 10px; }
.ef-draft-btn { border-color: var(--primary); color: var(--primary-dark); }
.ef-submit-btn { padding: 9px 22px; }
@media (max-width: 768px) {
  .ef-sheet-head, .ef-sheet-body, .ef-sheet-foot { padding-left: 16px; padding-right: 16px; }
  .ef-foot-actions { width: 100%; justify-content: flex-end; flex-wrap: wrap; }
}
</style>
