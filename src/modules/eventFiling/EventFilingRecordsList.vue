<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PaginationBar from '../../components/PaginationBar.vue'
import { FILING_STATUS_META, MATERIAL_DEFINITIONS } from './eventFilingConstants'
import { countUploadedMaterials } from './eventFilingStore'
import type { EventFilingRecord, EventFilingStatus } from './eventFilingTypes'

const props = defineProps<{
  records: EventFilingRecord[]
}>()

const emit = defineEmits<{
  view: [record: EventFilingRecord]
  edit: [record: EventFilingRecord]
  deleteDraft: [record: EventFilingRecord]
  createNew: []
}>()

const PAGE_SIZE = 6
const statusFilter = ref<'all' | EventFilingStatus>('all')
const page = ref(1)

const filtered = computed(() => {
  if (statusFilter.value === 'all') return props.records
  return props.records.filter((item) => item.status === statusFilter.value)
})

const paged = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return filtered.value.slice(start, start + PAGE_SIZE)
})

watch(statusFilter, () => {
  page.value = 1
})

watch(
  () => filtered.value.length,
  (len) => {
    const maxPage = Math.max(1, Math.ceil(len / PAGE_SIZE))
    if (page.value > maxPage) page.value = maxPage
  },
)

const statusCounts = computed(() => ({
  all: props.records.length,
  submitted: props.records.filter((r) => r.status === 'submitted').length,
  approved: props.records.filter((r) => r.status === 'approved').length,
  draft: props.records.filter((r) => r.status === 'draft').length,
}))
</script>

<template>
  <section class="ef-records">
    <div class="ef-records-bar">
      <div class="ef-filter-pills">
        <button
          type="button"
          class="filter-pill"
          :class="{ active: statusFilter === 'all' }"
          @click="statusFilter = 'all'"
        >
          全部 ({{ statusCounts.all }})
        </button>
        <button
          type="button"
          class="filter-pill"
          :class="{ active: statusFilter === 'submitted' }"
          @click="statusFilter = 'submitted'"
        >
          待确认立项 ({{ statusCounts.submitted }})
        </button>
        <button
          type="button"
          class="filter-pill"
          :class="{ active: statusFilter === 'draft' }"
          @click="statusFilter = 'draft'"
        >
          草稿未提交 ({{ statusCounts.draft }})
        </button>
        <button
          v-if="statusCounts.approved > 0"
          type="button"
          class="filter-pill"
          :class="{ active: statusFilter === 'approved' }"
          @click="statusFilter = 'approved'"
        >
          已确认立项 ({{ statusCounts.approved }})
        </button>
      </div>

      <button type="button" class="btn-primary" @click="emit('createNew')">
        ＋ 新建赛事申报
      </button>
    </div>

    <div v-if="paged.length === 0" class="card card-pad ef-records-empty">
      <p>当前筛选条件下暂无赛事申报记录。</p>
      <button type="button" class="btn-primary" @click="emit('createNew')">立即填报赛事申报</button>
    </div>

    <div v-else class="ef-record-grid">
      <article v-for="rec in paged" :key="rec.id" class="card ef-record-card">
        <div class="ef-rec-top">
          <div class="ef-rec-badges">
            <span class="tag" :class="FILING_STATUS_META[rec.status].tagClass">
              {{ FILING_STATUS_META[rec.status].label }}
            </span>
            <span class="ef-rec-code">{{ rec.code }}</span>
            <span class="ef-rec-rev">第 {{ rec.revision }} 版</span>
          </div>
          <span class="ef-rec-time">更新于 {{ rec.updatedAt }}</span>
        </div>

        <h3 class="ef-rec-title">{{ rec.form.eventName || '未命名赛事申报' }}</h3>

        <div class="ef-rec-facts">
          <span><strong>场馆：</strong>{{ rec.form.venue || '待填写' }}</span>
          <span>
            <strong>赛期：</strong>
            {{ rec.form.startDate && rec.form.endDate ? `${rec.form.startDate} 至 ${rec.form.endDate}` : '待填写' }}
          </span>
          <span><strong>规模：</strong>参赛 {{ rec.form.participants ?? '—' }} 人</span>
          <span>
            <strong>材料：</strong>已上传 {{ countUploadedMaterials(rec.form) }}/{{ MATERIAL_DEFINITIONS.length }} 项
            <template v-if="rec.form.activities.length > 0">
              · 附属保障 {{ rec.form.activities.length }} 项
            </template>
          </span>
        </div>

        <div class="ef-rec-units">
          主办：{{ rec.form.host || '—' }} ｜ 承办：{{ rec.form.organizer || '—' }}
        </div>

        <div class="ef-rec-actions">
          <button type="button" class="btn-ghost" @click="emit('view', rec)">查看详情</button>
          <button type="button" class="btn-primary" @click="emit('edit', rec)">
            {{ rec.status === 'draft' ? '继续编辑' : '修改补报' }}
          </button>
          <button
            v-if="rec.status === 'draft'"
            type="button"
            class="ef-del-btn"
            @click="emit('deleteDraft', rec)"
          >
            删除草稿
          </button>
        </div>
      </article>
    </div>

    <PaginationBar
      :total="filtered.length"
      :page="page"
      :page-size="PAGE_SIZE"
      unit="条"
      @update:page="page = $event"
    />
  </section>
</template>

<style scoped>
.ef-records {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ef-records-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.ef-filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ef-records-empty {
  text-align: center;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  color: var(--ink-3);
}

.ef-record-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.ef-record-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 6px;
}

.ef-rec-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.ef-rec-badges {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ef-rec-code,
.ef-rec-rev,
.ef-rec-time {
  font-size: 12px;
  color: var(--ink-3);
}

.ef-rec-title {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.35;
}

.ef-rec-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 12px;
  font-size: 13px;
  color: var(--ink-2);
}

.ef-rec-facts strong {
  color: var(--ink-3);
  font-weight: 600;
}

.ef-rec-units {
  font-size: 12.5px;
  color: var(--ink-3);
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.ef-rec-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 4px;
}

.ef-rec-actions .btn-ghost,
.ef-rec-actions .btn-primary {
  padding: 6px 14px;
  font-size: 13px;
}

.ef-del-btn {
  margin-left: auto;
  border: none;
  background: transparent;
  color: var(--red);
  font-size: 12.5px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 4px;
}

.ef-del-btn:hover {
  background: var(--red-soft);
}

@media (max-width: 820px) {
  .ef-record-grid,
  .ef-rec-facts {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
