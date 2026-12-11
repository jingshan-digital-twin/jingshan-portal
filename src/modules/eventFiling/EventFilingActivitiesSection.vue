<script setup lang="ts">
import { ACTIVITY_KIND_OPTIONS, SUPPORT_UNIT_OPTIONS } from './eventFilingConstants'
import { createNewActivityItem } from './eventFilingStore'
import type { EventActivityItem } from './eventFilingTypes'

const props = defineProps<{
  modelValue: EventActivityItem[]
  errors?: Record<string, string>
}>()

const emit = defineEmits<{
  'update:modelValue': [value: EventActivityItem[]]
}>()

function addActivity() {
  emit('update:modelValue', [...props.modelValue, createNewActivityItem()])
}

function removeActivity(idx: number) {
  const next = [...props.modelValue]
  next.splice(idx, 1)
  emit('update:modelValue', next)
}

function onKindChange(item: EventActivityItem) {
  const meta = ACTIVITY_KIND_OPTIONS.find((opt) => opt.kind === item.kind)
  if (meta) {
    item.unit = meta.defaultUnit
    if (item.assist === item.unit) item.assist = ''
  }
}
</script>

<template>
  <section class="ef-block">
    <div class="ef-block-head">
      <h3 class="ef-block-title">
        附属活动及特殊保障需求
        <span class="ef-count-dot">·</span>
        <span>{{ modelValue.length }} 项</span>
      </h3>
      <button type="button" class="btn-ghost ef-add-btn" @click="addActivity">
        ＋ 新增事项
      </button>
    </div>

    <div v-if="modelValue.length === 0" class="ef-empty-box">
      暂未添加附属活动或特殊保障需求；如赛事期间涉及农特产市集、开幕式、交通接驳、医疗急救或临时用电通信保障，可点击右上角“新增事项”。
    </div>

    <div v-else class="ef-activity-list">
      <div
        v-for="(item, idx) in modelValue"
        :key="item.id"
        class="ef-activity-card"
        :class="{ 'has-error': Boolean(errors?.[item.id]) }"
      >
        <div class="ef-activity-bar">
          <strong class="ef-activity-seq">事项 {{ idx + 1 }}</strong>
          <button
            type="button"
            class="ef-remove-link"
            @click="removeActivity(idx)"
          >
            删除事项
          </button>
        </div>

        <div class="ef-activity-grid">
          <label class="ef-field">
            <span class="ef-label">事项类型</span>
            <select v-model="item.kind" class="f-input" @change="onKindChange(item)">
              <option v-for="opt in ACTIVITY_KIND_OPTIONS" :key="opt.kind" :value="opt.kind">
                {{ opt.label }}
              </option>
            </select>
          </label>

          <label class="ef-field">
            <span class="ef-label">事项名称 <em class="ef-req">*</em></span>
            <input
              v-model.trim="item.name"
              type="text"
              class="f-input"
              maxlength="100"
              placeholder="如京山桥米农特产市集、开幕式"
            />
          </label>

          <label class="ef-field">
            <span class="ef-label">规模及单位</span>
            <input
              v-model.trim="item.scale"
              type="text"
              class="f-input"
              maxlength="120"
              placeholder="如 20 个展位、500 人"
            />
          </label>

          <label class="ef-field">
            <span class="ef-label">人员及设施需求</span>
            <input
              v-model.trim="item.facilities"
              type="text"
              class="f-input"
              maxlength="240"
              placeholder="如遮阳篷、临时供电、救护车等"
            />
          </label>

          <label class="ef-field">
            <span class="ef-label">位置要求</span>
            <input
              v-model.trim="item.location"
              type="text"
              class="f-input"
              maxlength="180"
              placeholder="如主赛场南门广场"
            />
          </label>

          <label class="ef-field">
            <span class="ef-label">服务时间</span>
            <input
              v-model.trim="item.period"
              type="text"
              class="f-input"
              maxlength="120"
              placeholder="如赛期每日 08:30–18:00"
            />
          </label>

          <label class="ef-field">
            <span class="ef-label">建议牵头部门</span>
            <select v-model="item.unit" class="f-input">
              <option value="">由组委会统筹</option>
              <option v-for="u in SUPPORT_UNIT_OPTIONS" :key="u" :value="u">{{ u }}</option>
            </select>
          </label>

          <label class="ef-field">
            <span class="ef-label">建议配合部门</span>
            <select v-model="item.assist" class="f-input">
              <option value="">待定</option>
              <option v-for="u in SUPPORT_UNIT_OPTIONS" :key="u" :value="u">{{ u }}</option>
            </select>
          </label>

          <label class="ef-field">
            <span class="ef-label">备注</span>
            <input
              v-model.trim="item.note"
              type="text"
              class="f-input"
              maxlength="240"
              placeholder="补充说明（选填）"
            />
          </label>
        </div>

        <p v-if="errors?.[item.id]" class="ef-inline-err" role="alert">{{ errors[item.id] }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ef-block {
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.ef-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.ef-block-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ef-count-dot {
  color: var(--ink-3);
}

.ef-add-btn {
  padding: 6px 14px;
  font-size: 13.5px;
  border-color: var(--line-strong);
  color: var(--primary-dark);
}

.ef-empty-box {
  padding: 16px 18px;
  background: var(--surface-soft);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-xs);
  color: var(--ink-3);
  font-size: 13.5px;
  line-height: 1.55;
}

.ef-activity-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ef-activity-card {
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: #fafcfb;
  padding: 14px 16px 16px;
}

.ef-activity-card.has-error {
  border-color: #ebb3b7;
  background: #fffafa;
}

.ef-activity-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
}

.ef-activity-seq {
  font-size: 14px;
  font-weight: 800;
  color: var(--primary-dark);
}

.ef-remove-link {
  border: none;
  background: transparent;
  color: var(--red);
  font-size: 13px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}

.ef-remove-link:hover {
  background: var(--red-soft);
}

.ef-activity-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px 14px;
}

.ef-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.ef-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-2);
}

.ef-req {
  color: var(--red);
  font-style: normal;
  margin-left: 2px;
}

.ef-inline-err {
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--red);
  font-weight: 600;
}

@media (max-width: 900px) {
  .ef-activity-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .ef-activity-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
