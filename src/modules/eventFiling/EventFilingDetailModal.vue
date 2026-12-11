<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import {
  activityKindLabel,
  FILING_STATUS_META,
  formatFileSize,
  MATERIAL_DEFINITIONS,
} from './eventFilingConstants'
import type { EventFilingRecord, EventMaterialFileRecord } from './eventFilingTypes'
import { isPreviewableFile, openMaterialRecord } from './fileBlobStore'

const props = defineProps<{
  record: EventFilingRecord | null
}>()

const emit = defineEmits<{
  close: []
  edit: [record: EventFilingRecord]
  notify: [message: string]
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.record) emit('close')
}

async function openDoc(file: EventMaterialFileRecord, mode: 'preview' | 'download') {
  const ok = await openMaterialRecord(file, mode)
  if (!ok) {
    emit('notify', `「${file.name}」为历史归档记录，如需替换原件请点击“修改补报”。`)
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="record" class="modal-backdrop ef-detail-backdrop" @click.self="emit('close')">
    <div class="ef-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="ef-detail-title">
      <div class="ef-detail-head">
        <div>
          <div class="ef-detail-meta">
            <span class="tag" :class="FILING_STATUS_META[record.status].tagClass">
              {{ FILING_STATUS_META[record.status].label }}
            </span>
            <span>申报编号：{{ record.code }}</span>
            <span>第 {{ record.revision }} 版</span>
          </div>
          <h2 id="ef-detail-title">{{ record.form.eventName || '未命名赛事申报' }}</h2>
        </div>
        <button type="button" class="btn-ghost" @click="emit('close')">关闭</button>
      </div>

      <div class="ef-detail-scroll">
        <section class="ef-detail-sec">
          <h3>办赛信息与竞赛规模</h3>
          <div class="ef-kv-grid">
            <div><span>省份</span><strong>{{ record.form.province || '—' }}</strong></div>
            <div><span>比赛地点（场馆）</span><strong>{{ record.form.venue || '—' }}</strong></div>
            <div><span>比赛日期</span><strong>{{ record.form.startDate || '—' }} 至 {{ record.form.endDate || '—' }}</strong></div>
            <div><span>签位</span><strong>{{ record.form.drawSize || '—' }}</strong></div>
            <div><span>赛制</span><strong>{{ record.form.format || '—' }}</strong></div>
            <div>
              <span>规模人数</span>
              <strong>
                参赛 {{ record.form.participants ?? '—' }} 人 · 随行 {{ record.form.companions ?? '—' }} 人 · 预计观众 {{ record.form.spectators ?? '—' }} 人
              </strong>
            </div>
          </div>
        </section>

        <section class="ef-detail-sec">
          <h3>主承办单位与申报联系</h3>
          <div class="ef-kv-grid">
            <div><span>主办单位</span><strong>{{ record.form.host || '—' }}</strong></div>
            <div><span>承办单位</span><strong>{{ record.form.organizer || '—' }}</strong></div>
            <div><span>协办单位</span><strong>{{ record.form.cohost || '—' }}</strong></div>
            <div><span>联系人</span><strong>{{ record.form.contact || '—' }}</strong></div>
            <div><span>联系电话</span><strong>{{ record.form.phone || '—' }}</strong></div>
            <div><span>申请日期</span><strong>{{ record.form.applyDate || '—' }}</strong></div>
          </div>
        </section>

        <section v-if="record.form.regulations || record.form.experience" class="ef-detail-sec">
          <h3>竞赛规程与办赛经历</h3>
          <div v-if="record.form.regulations" class="ef-text-block">
            <span>竞赛规程</span>
            <p>{{ record.form.regulations }}</p>
          </div>
          <div v-if="record.form.experience" class="ef-text-block">
            <span>办赛经历信息</span>
            <p>{{ record.form.experience }}</p>
          </div>
        </section>

        <section class="ef-detail-sec">
          <h3>附属活动及特殊保障需求（{{ record.form.activities.length }} 项）</h3>
          <div v-if="record.form.activities.length === 0" class="ef-muted">未填报附属活动或特殊保障需求</div>
          <div v-else class="ef-detail-acts">
            <div v-for="(act, idx) in record.form.activities" :key="act.id" class="ef-detail-act">
              <div class="ef-act-top">
                <strong>{{ idx + 1 }}. {{ act.name || '未命名事项' }}</strong>
                <span class="tag green">{{ activityKindLabel(act.kind) }}</span>
              </div>
              <p>
                规模：{{ act.scale || '—' }} ｜ 设施：{{ act.facilities || '—' }} ｜ 位置：{{ act.location || '—' }}
              </p>
              <p>
                时间：{{ act.period || '—' }} ｜ 牵头部门：{{ act.unit || '由组委会统筹' }}
                <template v-if="act.assist"> ｜ 配合部门：{{ act.assist }}</template>
                <template v-if="act.note"> ｜ 备注：{{ act.note }}</template>
              </p>
            </div>
          </div>
        </section>

        <section class="ef-detail-sec">
          <h3>分类材料</h3>
          <div class="ef-detail-mats">
            <div v-for="def in MATERIAL_DEFINITIONS" :key="def.key" class="ef-detail-mat-row">
              <strong>{{ def.label }}</strong>
              <div class="ef-detail-mat-val">
                <template v-if="record.form.materials[def.key]?.current">
                  <span>
                    {{ record.form.materials[def.key]!.current!.name }}
                    <small>({{ formatFileSize(record.form.materials[def.key]!.current!.size) }})</small>
                  </span>
                  <div class="ef-detail-mat-links">
                    <button
                      v-if="record.form.materials[def.key]!.current!.hasBlob && isPreviewableFile(record.form.materials[def.key]!.current!)"
                      type="button"
                      class="ef-inline-link"
                      @click="openDoc(record.form.materials[def.key]!.current!, 'preview')"
                    >
                      预览
                    </button>
                    <button
                      v-if="record.form.materials[def.key]!.current!.hasBlob"
                      type="button"
                      class="ef-inline-link"
                      @click="openDoc(record.form.materials[def.key]!.current!, 'download')"
                    >
                      下载
                    </button>
                  </div>
                </template>
                <span v-else class="ef-muted">未上传</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div class="ef-detail-foot">
        <span class="ef-detail-stamp">最近更新：{{ record.updatedAt }}</span>
        <div class="ef-detail-btns">
          <button type="button" class="btn-ghost" @click="emit('close')">关闭</button>
          <button type="button" class="btn-primary" @click="emit('edit', record)">
            {{ record.status === 'draft' ? '继续编辑草稿' : '修改并补报材料' }}
          </button>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<style scoped>
.ef-detail-backdrop {
  z-index: 1120;
}

.ef-detail-dialog {
  width: min(820px, 95vw);
  max-height: 88vh;
  background: #ffffff;
  border-radius: 10px;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ef-detail-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 22px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-soft);
}

.ef-detail-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12.5px;
  color: var(--ink-3);
  margin-bottom: 6px;
}

.ef-detail-head h2 {
  font-size: 19px;
  font-weight: 800;
  color: var(--ink);
}

.ef-detail-scroll {
  padding: 18px 22px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ef-detail-sec h3 {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--primary-dark);
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line);
}

.ef-kv-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
}

.ef-kv-grid > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 13.5px;
}

.ef-kv-grid span {
  font-size: 12px;
  color: var(--ink-3);
}

.ef-kv-grid strong {
  color: var(--ink);
  font-weight: 600;
}

.ef-text-block {
  margin-bottom: 10px;
}

.ef-text-block:last-child {
  margin-bottom: 0;
}

.ef-text-block span {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
  margin-bottom: 4px;
}

.ef-text-block p {
  font-size: 13.5px;
  color: var(--ink);
  background: var(--surface-soft);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 10px 12px;
  white-space: pre-wrap;
  line-height: 1.6;
}

.ef-muted {
  font-size: 13px;
  color: var(--ink-3);
}

.ef-detail-acts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ef-detail-act {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--surface-soft);
  font-size: 13px;
  color: var(--ink-2);
}

.ef-act-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.ef-act-top strong {
  color: var(--ink);
  font-size: 13.5px;
}

.ef-detail-mats {
  border: 1px solid var(--line);
  border-radius: 6px;
  overflow: hidden;
}

.ef-detail-mat-row {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  padding: 9px 12px;
  border-bottom: 1px solid var(--line);
  font-size: 13.5px;
}

.ef-detail-mat-row:last-child {
  border-bottom: none;
}

.ef-detail-mat-val {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.ef-detail-mat-val small {
  color: var(--ink-3);
  margin-left: 4px;
}

.ef-detail-mat-links {
  display: inline-flex;
  gap: 10px;
}

.ef-inline-link {
  border: none;
  background: transparent;
  color: var(--primary);
  font-size: 12.5px;
  font-weight: 700;
  padding: 0;
}

.ef-inline-link:hover {
  text-decoration: underline;
}

.ef-detail-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-top: 1px solid var(--line);
  background: var(--surface-soft);
}

.ef-detail-stamp {
  font-size: 12.5px;
  color: var(--ink-3);
}

.ef-detail-btns {
  display: flex;
  gap: 10px;
}

@media (max-width: 640px) {
  .ef-kv-grid,
  .ef-detail-mat-row {
    grid-template-columns: minmax(0, 1fr);
  }
  .ef-detail-foot {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
