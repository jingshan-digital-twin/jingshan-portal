<script setup lang="ts">
import { computed } from 'vue'
import ComboInput from './ComboInput.vue'
import {
  DRAW_SIZE_OPTIONS,
  getVenueOptions,
  MATCH_FORMAT_OPTIONS,
  PROVINCE_OPTIONS,
} from './eventFilingConstants'
import type { EventFilingFormData } from './eventFilingTypes'

const props = defineProps<{
  form: EventFilingFormData
  fieldErrors: Record<string, string>
}>()

const venueOptions = computed(() => getVenueOptions())

function onNumberInput(key: 'participants' | 'companions' | 'spectators', event: Event) {
  const raw = (event.target as HTMLInputElement).value.trim()
  if (!raw) {
    props.form[key] = null
    return
  }
  const parsed = Number.parseInt(raw, 10)
  props.form[key] = Number.isNaN(parsed) ? null : Math.max(0, parsed)
}
</script>

<template>
  <div class="ef-basics">
    <h2 class="ef-major-heading">赛事基本信息</h2>

    <!-- 1. 办赛信息 -->
    <section class="ef-group">
      <h3 class="ef-group-title">办赛信息</h3>
      <div class="ef-row ef-row-name-prov">
        <label class="ef-field">
          <span class="ef-label">赛事名称 <em class="ef-req">*</em></span>
          <input
            v-model.trim="form.eventName"
            type="text"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.eventName) }"
            maxlength="120"
            placeholder="如中国村网（京山）总决赛"
          />
          <span v-if="fieldErrors.eventName" class="ef-field-err">{{ fieldErrors.eventName }}</span>
        </label>

        <div class="ef-field">
          <label for="ef-province" class="ef-label">省份 <em class="ef-req">*</em></label>
          <ComboInput
            id="ef-province"
            v-model="form.province"
            :options="PROVINCE_OPTIONS"
            placeholder="请选择或输入"
            :invalid="Boolean(fieldErrors.province)"
          />
          <span v-if="fieldErrors.province" class="ef-field-err">{{ fieldErrors.province }}</span>
        </div>
      </div>

      <div class="ef-row ef-row-2">
        <div class="ef-field">
          <label for="ef-venue" class="ef-label">比赛地点（场馆） <em class="ef-req">*</em></label>
          <ComboInput
            id="ef-venue"
            v-model="form.venue"
            :options="venueOptions"
            placeholder="请选择或输入比赛场馆"
            :invalid="Boolean(fieldErrors.venue)"
          />
          <span v-if="fieldErrors.venue" class="ef-field-err">{{ fieldErrors.venue }}</span>
        </div>

        <div class="ef-field">
          <span class="ef-label">比赛日期 <em class="ef-req">*</em></span>
          <div class="ef-date-range" :class="{ 'is-invalid': Boolean(fieldErrors.dateRange) }">
            <input
              v-model="form.startDate"
              type="date"
              class="ef-date-input"
              aria-label="比赛开始日期"
            />
            <span class="ef-date-sep">至</span>
            <input
              v-model="form.endDate"
              type="date"
              class="ef-date-input"
              :min="form.startDate || undefined"
              aria-label="比赛结束日期"
            />
          </div>
          <span v-if="fieldErrors.dateRange" class="ef-field-err">{{ fieldErrors.dateRange }}</span>
        </div>
      </div>
    </section>

    <!-- 2. 竞赛设置与规模 -->
    <section class="ef-group">
      <h3 class="ef-group-title">竞赛设置与规模</h3>
      <div class="ef-row ef-row-scale">
        <div class="ef-field">
          <label for="ef-draw" class="ef-label">签位</label>
          <ComboInput
            id="ef-draw"
            v-model="form.drawSize"
            :options="DRAW_SIZE_OPTIONS"
            placeholder="如男单 32 签、女双 16 签"
          />
        </div>

        <div class="ef-field">
          <label for="ef-format" class="ef-label">赛制</label>
          <ComboInput
            id="ef-format"
            v-model="form.format"
            :options="MATCH_FORMAT_OPTIONS"
            placeholder="如小组循环后单淘汰"
          />
        </div>

        <label class="ef-field">
          <span class="ef-label">参赛人数 <em class="ef-req">*</em></span>
          <input
            :value="form.participants ?? ''"
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.participants) }"
            placeholder="人数"
            @input="onNumberInput('participants', $event)"
          />
          <span v-if="fieldErrors.participants" class="ef-field-err">{{ fieldErrors.participants }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">随行人数</span>
          <input
            :value="form.companions ?? ''"
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.companions) }"
            placeholder="人数"
            @input="onNumberInput('companions', $event)"
          />
          <span v-if="fieldErrors.companions" class="ef-field-err">{{ fieldErrors.companions }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">预计观众</span>
          <input
            :value="form.spectators ?? ''"
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.spectators) }"
            placeholder="人数"
            @input="onNumberInput('spectators', $event)"
          />
          <span v-if="fieldErrors.spectators" class="ef-field-err">{{ fieldErrors.spectators }}</span>
        </label>
      </div>
    </section>

    <!-- 3. 主承办单位 -->
    <section class="ef-group">
      <h3 class="ef-group-title">主承办单位</h3>
      <div class="ef-row ef-row-3">
        <label class="ef-field">
          <span class="ef-label">主办单位 <em class="ef-req">*</em></span>
          <input
            v-model.trim="form.host"
            type="text"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.host) }"
            maxlength="160"
            placeholder="请输入主办单位名称"
          />
          <span v-if="fieldErrors.host" class="ef-field-err">{{ fieldErrors.host }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">承办单位 <em class="ef-req">*</em></span>
          <input
            v-model.trim="form.organizer"
            type="text"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.organizer) }"
            maxlength="160"
            placeholder="请输入承办单位名称"
          />
          <span v-if="fieldErrors.organizer" class="ef-field-err">{{ fieldErrors.organizer }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">协办单位</span>
          <input
            v-model.trim="form.cohost"
            type="text"
            class="f-input"
            maxlength="160"
            placeholder="选填，多个单位请用顿号分隔"
          />
        </label>
      </div>
    </section>

    <!-- 4. 申报联系信息 -->
    <section class="ef-group">
      <h3 class="ef-group-title">申报联系信息</h3>
      <div class="ef-row ef-row-3">
        <label class="ef-field">
          <span class="ef-label">联系人 <em class="ef-req">*</em></span>
          <input
            v-model.trim="form.contact"
            type="text"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.contact) }"
            maxlength="60"
            placeholder="申报对接人姓名"
          />
          <span v-if="fieldErrors.contact" class="ef-field-err">{{ fieldErrors.contact }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">联系电话 <em class="ef-req">*</em></span>
          <input
            v-model.trim="form.phone"
            type="tel"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.phone) }"
            maxlength="32"
            placeholder="手机号或区号座机号"
          />
          <span v-if="fieldErrors.phone" class="ef-field-err">{{ fieldErrors.phone }}</span>
        </label>

        <label class="ef-field">
          <span class="ef-label">申请日期 <em class="ef-req">*</em></span>
          <input
            v-model="form.applyDate"
            type="date"
            class="f-input"
            :class="{ 'is-invalid': Boolean(fieldErrors.applyDate) }"
          />
          <span v-if="fieldErrors.applyDate" class="ef-field-err">{{ fieldErrors.applyDate }}</span>
        </label>
      </div>
    </section>

    <!-- 5. 竞赛规程 -->
    <section class="ef-group">
      <h3 class="ef-group-title">竞赛规程</h3>
      <textarea
        v-model.trim="form.regulations"
        rows="4"
        maxlength="2200"
        class="f-input ef-textarea"
        aria-label="竞赛规程"
        placeholder="可填写参赛资格、竞赛办法、计分及录取规则。"
      />
    </section>

    <!-- 6. 办赛经历信息 -->
    <section class="ef-group">
      <h3 class="ef-group-title">办赛经历信息</h3>
      <textarea
        v-model.trim="form.experience"
        rows="4"
        maxlength="2200"
        class="f-input ef-textarea"
        aria-label="办赛经历信息"
        placeholder="可填写历届赛事的举办时间、地点、参赛规模及主要成果。"
      />
    </section>
  </div>
</template>

<style scoped>
.ef-basics {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ef-major-heading {
  font-size: 16px;
  font-weight: 800;
  color: var(--primary-dark);
  padding-left: 10px;
  border-left: 3px solid var(--primary);
  line-height: 1.3;
}

.ef-group {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.ef-group:first-of-type {
  padding-top: 4px;
  border-top: none;
}

.ef-group-title {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--ink);
}

.ef-row {
  display: grid;
  gap: 14px 16px;
}

.ef-row-name-prov {
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
}

.ef-row-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.ef-row-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.ef-row-scale {
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.35fr) minmax(0, 0.85fr) minmax(0, 0.85fr) minmax(0, 0.85fr);
}

.ef-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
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

.ef-field .f-input.is-invalid {
  border-color: var(--red);
  background: #fff9f9;
}

.ef-field-err {
  font-size: 12px;
  color: var(--red);
  font-weight: 600;
}

.ef-date-range {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  border: 1px solid #d1e0da;
  background: #f8fbfa;
  border-radius: var(--radius-sm);
  padding: 0 12px;
  min-height: 41px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.ef-date-range:focus-within {
  border-color: var(--primary);
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(11, 115, 82, 0.1);
}

.ef-date-range.is-invalid {
  border-color: var(--red);
  background: #fff9f9;
}

.ef-date-input {
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: var(--ink);
  padding: 8px 0;
}

.ef-date-sep {
  font-size: 13px;
  color: var(--ink-3);
  padding: 0 2px;
}

.ef-textarea {
  resize: vertical;
  min-height: 104px;
  line-height: 1.65;
}

@media (max-width: 1024px) {
  .ef-row-scale {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .ef-row-name-prov,
  .ef-row-2,
  .ef-row-3,
  .ef-row-scale {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
