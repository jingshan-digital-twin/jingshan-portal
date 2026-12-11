<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ACCEPTED_MATERIAL_ATTR,
  ACCEPTED_MATERIAL_EXTENSIONS,
  formatFileSize,
  MATERIAL_DEFINITIONS,
  MAX_MATERIAL_SIZE_BYTES,
} from './eventFilingConstants'
import type { EventMaterialFileRecord, EventMaterialKey, EventMaterialSlot } from './eventFilingTypes'
import { isPreviewableFile, openMaterialRecord, putMaterialBlob } from './fileBlobStore'

const props = defineProps<{
  modelValue: Record<EventMaterialKey, EventMaterialSlot>
  requiredError?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<EventMaterialKey, EventMaterialSlot>]
  notify: [message: string]
}>()

const rowErrors = reactive<Partial<Record<EventMaterialKey, string>>>({})
const expandedHistory = reactive<Partial<Record<EventMaterialKey, boolean>>>({})
const inputRefs = ref<Partial<Record<EventMaterialKey, HTMLInputElement | null>>>({})

function setInputRef(key: EventMaterialKey, el: unknown) {
  inputRefs.value[key] = el instanceof HTMLInputElement ? el : null
}

function triggerPick(key: EventMaterialKey) {
  rowErrors[key] = ''
  inputRefs.value[key]?.click()
}

function isAllowedFile(file: File): boolean {
  const lower = file.name.toLowerCase()
  return ACCEPTED_MATERIAL_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

function formatUploadStamp(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

async function onFileSelected(key: EventMaterialKey, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  rowErrors[key] = ''

  if (!isAllowedFile(file)) {
    rowErrors[key] = '仅支持 Word（.doc/.docx）、PDF 或图片（.png/.jpg/.jpeg/.webp）格式'
    return
  }
  if (file.size > MAX_MATERIAL_SIZE_BYTES) {
    rowErrors[key] = `单件材料不能超过 20 MB（当前 ${formatFileSize(file.size)}）`
    return
  }

  const recordId = `mat-${key}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  await putMaterialBlob(recordId, file)

  const record: EventMaterialFileRecord = {
    id: recordId,
    name: file.name,
    size: file.size,
    mimeType: file.type || '',
    uploadedAt: formatUploadStamp(),
    hasBlob: true,
  }

  const prevSlot = props.modelValue[key] ?? { current: null, history: [] }
  const nextHistory = prevSlot.current ? [prevSlot.current, ...prevSlot.history] : [...prevSlot.history]

  emit('update:modelValue', {
    ...props.modelValue,
    [key]: {
      current: record,
      history: nextHistory,
    },
  })
}

function removeCurrent(key: EventMaterialKey) {
  rowErrors[key] = ''
  const prevSlot = props.modelValue[key]
  if (!prevSlot?.current) return
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: {
      current: null,
      history: prevSlot.history,
    },
  })
}

async function handleOpen(record: EventMaterialFileRecord, mode: 'preview' | 'download') {
  const ok = await openMaterialRecord(record, mode)
  if (!ok) {
    emit('notify', `「${record.name}」原件仅在本次上传设备本地缓存，如需替换可重新选择文件。`)
  }
}

function toggleHistory(key: EventMaterialKey) {
  expandedHistory[key] = !expandedHistory[key]
}
</script>

<template>
  <section class="ef-block">
    <div class="ef-mat-head">
      <h3 class="ef-block-title">分类材料</h3>
      <p class="ef-mat-hint">支持 Word、PDF、图片，单件最多 20 MB。替换后可查原件。</p>
    </div>

    <p v-if="requiredError" class="ef-mat-alert" role="alert">{{ requiredError }}</p>

    <div class="ef-mat-table">
      <div
        v-for="def in MATERIAL_DEFINITIONS"
        :key="def.key"
        class="ef-mat-row"
        :class="{ 'row-invalid': def.key === 'application' && Boolean(requiredError) && !modelValue[def.key]?.current }"
      >
        <div class="ef-mat-name">
          <strong>{{ def.label }}</strong>
          <span v-if="def.required" class="ef-req-pill">必传</span>
        </div>

        <div class="ef-mat-status">
          <template v-if="modelValue[def.key]?.current">
            <div class="ef-file-line">
              <span class="ef-file-dot" aria-hidden="true" />
              <span class="ef-file-name" :title="modelValue[def.key]!.current!.name">
                {{ modelValue[def.key]!.current!.name }}
              </span>
              <span class="ef-file-meta">
                {{ formatFileSize(modelValue[def.key]!.current!.size) }}
              </span>
            </div>
            <div class="ef-file-actions">
              <button
                v-if="modelValue[def.key]!.current!.hasBlob && isPreviewableFile(modelValue[def.key]!.current!)"
                type="button"
                class="ef-link-btn"
                @click="handleOpen(modelValue[def.key]!.current!, 'preview')"
              >
                预览原件
              </button>
              <button
                v-if="modelValue[def.key]!.current!.hasBlob"
                type="button"
                class="ef-link-btn"
                @click="handleOpen(modelValue[def.key]!.current!, 'download')"
              >
                下载
              </button>
              <button
                type="button"
                class="ef-link-btn danger"
                @click="removeCurrent(def.key)"
              >
                移除
              </button>
              <button
                v-if="modelValue[def.key]!.history.length > 0"
                type="button"
                class="ef-link-btn muted"
                @click="toggleHistory(def.key)"
              >
                {{ expandedHistory[def.key] ? '收起历史原件' : `查看替换前原件 (${modelValue[def.key]!.history.length})` }}
              </button>
            </div>
          </template>
          <template v-else>
            <span class="ef-unloaded">未上传</span>
            <button
              v-if="modelValue[def.key]?.history?.length"
              type="button"
              class="ef-link-btn muted ef-history-inline"
              @click="toggleHistory(def.key)"
            >
              {{ expandedHistory[def.key] ? '收起历史原件' : `历史原件 (${modelValue[def.key]!.history.length})` }}
            </button>
          </template>

          <p v-if="rowErrors[def.key]" class="ef-row-err" role="alert">{{ rowErrors[def.key] }}</p>

          <div v-if="expandedHistory[def.key] && modelValue[def.key]?.history.length" class="ef-history-box">
            <div v-for="(oldFile, idx) in modelValue[def.key]!.history" :key="oldFile.id" class="ef-history-item">
              <span class="ef-history-tag">原件 {{ modelValue[def.key]!.history.length - idx }}</span>
              <span class="ef-history-name" :title="oldFile.name">{{ oldFile.name }}</span>
              <span class="ef-history-time">{{ oldFile.uploadedAt }}</span>
              <button
                v-if="oldFile.hasBlob"
                type="button"
                class="ef-link-btn"
                @click="handleOpen(oldFile, isPreviewableFile(oldFile) ? 'preview' : 'download')"
              >
                查看
              </button>
            </div>
          </div>
        </div>

        <div class="ef-mat-picker">
          <input
            :ref="(el) => setInputRef(def.key, el)"
            type="file"
            class="ef-hidden-file"
            :accept="ACCEPTED_MATERIAL_ATTR"
            :aria-label="def.label"
            @change="onFileSelected(def.key, $event)"
          />
          <button type="button" class="btn-ghost ef-pick-btn" @click="triggerPick(def.key)">
            {{ modelValue[def.key]?.current ? '替换文件' : '选择文件' }}
          </button>
          <span class="ef-pick-state">
            {{ modelValue[def.key]?.current ? '已上传' : '未选择文件' }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ef-block {
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.ef-mat-head {
  margin-bottom: 12px;
}

.ef-block-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 6px;
}

.ef-mat-hint {
  font-size: 13px;
  color: var(--ink-3);
}

.ef-mat-alert {
  margin-bottom: 12px;
  padding: 9px 12px;
  border-radius: var(--radius-xs);
  background: var(--red-soft);
  border: 1px solid #f4c2c6;
  color: var(--red);
  font-size: 13px;
  font-weight: 700;
}

.ef-mat-table {
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #ffffff;
  overflow: hidden;
}

.ef-mat-row {
  display: grid;
  grid-template-columns: 164px minmax(0, 1fr) 216px;
  gap: 14px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  transition: background-color 0.14s ease;
}

.ef-mat-row:last-child {
  border-bottom: none;
}

.ef-mat-row:hover {
  background: #fafcfb;
}

.ef-mat-row.row-invalid {
  background: #fff9f9;
}

.ef-mat-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--ink);
}

.ef-mat-name strong {
  font-weight: 700;
}

.ef-req-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--red-soft);
  color: var(--red);
}

.ef-mat-status {
  min-width: 0;
}

.ef-unloaded {
  font-size: 13.5px;
  color: var(--ink-3);
}

.ef-history-inline {
  margin-left: 10px;
}

.ef-file-line {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.ef-file-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--primary);
  flex-shrink: 0;
}

.ef-file-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ef-file-meta {
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
  flex-shrink: 0;
}

.ef-file-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.ef-link-btn {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--primary);
}

.ef-link-btn:hover {
  text-decoration: underline;
}

.ef-link-btn.danger {
  color: var(--red);
}

.ef-link-btn.muted {
  color: var(--ink-2);
}

.ef-row-err {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--red);
  font-weight: 600;
}

.ef-history-box {
  margin-top: 8px;
  padding: 8px 10px;
  background: var(--surface-soft);
  border: 1px solid var(--line);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ef-history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--ink-2);
  min-width: 0;
}

.ef-history-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-3);
  background: #eaf1ee;
  padding: 1px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.ef-history-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.ef-history-time {
  color: var(--ink-3);
  font-size: 11.5px;
  white-space: nowrap;
}

.ef-mat-picker {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.ef-hidden-file {
  display: none;
}

.ef-pick-btn {
  padding: 5px 12px;
  font-size: 13px;
}

.ef-pick-state {
  font-size: 12.5px;
  color: var(--ink-3);
  min-width: 68px;
  text-align: right;
  white-space: nowrap;
}

@media (max-width: 820px) {
  .ef-mat-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .ef-mat-picker {
    justify-content: flex-start;
  }

  .ef-pick-state {
    text-align: left;
  }
}
</style>
