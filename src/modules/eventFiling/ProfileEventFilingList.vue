<script setup lang="ts">
import { usePortalStore } from '../../store/usePortalStore'
import { FILING_STATUS_META, MATERIAL_DEFINITIONS } from './eventFilingConstants'
import { countUploadedMaterials, useEventFilingStore } from './eventFilingStore'
import type { EventFilingRecord } from './eventFilingTypes'

defineProps<{
  filings: EventFilingRecord[]
}>()

const { navigateToModulePage } = usePortalStore()
const { requestFilingTarget } = useEventFilingStore()

function openInFilingPage(record: EventFilingRecord, mode: 'view' | 'edit') {
  requestFilingTarget(record.id, mode)
  navigateToModulePage(14)
}

function startNewFiling() {
  navigateToModulePage(14)
}
</script>

<template>
  <div class="pf-filing-wrap">
    <div v-if="filings.length === 0" class="pf-filing-empty">
      <p>当前账户暂无赛事申报记录</p>
      <button type="button" class="btn-primary" @click="startNewFiling">前往赛事申报</button>
    </div>

    <template v-else>
      <div class="pf-filing-top">
        <span class="pf-filing-summary">共 {{ filings.length }} 条申报记录</span>
        <button type="button" class="btn-primary pf-filing-new" @click="startNewFiling">＋ 新建赛事申报</button>
      </div>

      <div class="pf-filing-table-wrap">
        <table class="clean-table pf-filing-table">
          <thead>
            <tr>
              <th>申报编号</th>
              <th class="col-name">赛事名称与场馆</th>
              <th>比赛日期</th>
              <th>报备材料</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="rec in filings" :key="rec.id">
              <td class="nowrap" style="font-weight: 700">{{ rec.code }}</td>
              <td class="col-name">
                <button type="button" class="pf-filing-title-link" @click="openInFilingPage(rec, 'view')">
                  {{ rec.form.eventName || '未命名赛事申报' }}
                </button>
                <div class="pf-filing-sub">
                  {{ rec.form.venue || '待选场馆' }} · 参赛 {{ rec.form.participants ?? '—' }} 人
                </div>
              </td>
              <td class="nowrap">
                {{ rec.form.startDate && rec.form.endDate ? `${rec.form.startDate} 至 ${rec.form.endDate}` : '待填写' }}
              </td>
              <td class="nowrap">
                {{ countUploadedMaterials(rec.form) }} / {{ MATERIAL_DEFINITIONS.length }} 项
              </td>
              <td class="nowrap">
                <span class="tag" :class="FILING_STATUS_META[rec.status].tagClass">
                  {{ FILING_STATUS_META[rec.status].label }}
                </span>
              </td>
              <td class="nowrap">
                <div class="pf-act-group">
                  <button type="button" class="btn-ghost pf-act-btn" @click="openInFilingPage(rec, 'view')">
                    查看详情
                  </button>
                  <button type="button" class="btn-ghost pf-act-btn" @click="openInFilingPage(rec, 'edit')">
                    {{ rec.status === 'draft' ? '继续编辑' : '修改补报' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pf-filing-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pf-filing-table-wrap {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.pf-filing-table {
  min-width: 780px;
}

.pf-filing-table th,
.pf-filing-table td.nowrap {
  white-space: nowrap;
}

.pf-filing-table .col-name {
  min-width: 210px;
  white-space: normal;
}

.pf-filing-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.pf-filing-summary {
  font-size: 13px;
  color: var(--ink-3);
}

.pf-filing-new {
  padding: 6px 14px;
  font-size: 13px;
}

.pf-filing-empty {
  text-align: center;
  padding: 28px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--ink-3);
  font-size: 14px;
}

.pf-filing-title-link {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
  text-align: left;
  line-height: 1.4;
}

.pf-filing-title-link:hover {
  color: var(--primary);
  text-decoration: underline;
}

.pf-filing-sub {
  font-size: 12.5px;
  color: var(--ink-3);
  margin-top: 2px;
}

.pf-act-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pf-act-btn {
  padding: 4px 10px;
  font-size: 12.5px;
}
</style>
