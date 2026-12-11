<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SummerCampTrack } from '../../data/schoolProfile'
import { SUMMER_CAMP } from '../../data/schoolProfile'
import {
  CAMPUS_TIME_SLOTS,
  SCHOOL_REHAB_ITEMS,
  type CampusServiceCoach,
  type RehabServiceItem,
} from '../../data/schoolServicesData'
import { BOOKING_DATES } from '../../mock/schedules'

export type BookingModalPayload =
  | { mode: 'camp'; track: SummerCampTrack; termLabel?: string }
  | { mode: 'service'; coach: CampusServiceCoach; rehabItem?: RehabServiceItem }

const props = defineProps<{
  payload: BookingModalPayload | null
  defaultStudentName: string
}>()

const emit = defineEmits<{
  close: []
  confirm: [
    result: {
      mode: 'camp' | 'service'
      archiveType: '夏令营参训' | '技术加训' | '体能加训' | '康复理疗'
      studentName: string
      title: string
      subtitle: string
      instructor: string
      scheduleText: string
      location: string
      fee: number
      summary: string
    },
  ]
}>()

const studentName = ref(props.defaultStudentName || '青少年学员')
const selectedTerm = ref(SUMMER_CAMP.terms[0]!.label)
const selectedDate = ref(BOOKING_DATES[0]?.iso ?? '2026-12-12')
const selectedSlot = ref<string>(CAMPUS_TIME_SLOTS[2])
const selectedRehabId = ref(SCHOOL_REHAB_ITEMS[0]!.id)
const remark = ref('')

watch(
  () => props.payload,
  (val) => {
    if (!val) return
    studentName.value = props.defaultStudentName || '青少年学员'
    remark.value = ''
    if (val.mode === 'camp') {
      selectedTerm.value = val.termLabel || SUMMER_CAMP.terms[0]!.label
    } else {
      selectedDate.value = BOOKING_DATES[0]?.iso ?? '2026-12-12'
      selectedSlot.value = CAMPUS_TIME_SLOTS[2]
      selectedRehabId.value = val.rehabItem?.id ?? SCHOOL_REHAB_ITEMS[0]!.id
    }
  },
  { immediate: true },
)

const activeTermObj = computed(
  () => SUMMER_CAMP.terms.find((t) => t.label === selectedTerm.value) ?? SUMMER_CAMP.terms[0]!,
)

const activeRehabObj = computed(
  () => SCHOOL_REHAB_ITEMS.find((item) => item.id === selectedRehabId.value) ?? SCHOOL_REHAB_ITEMS[0]!,
)

function handleSubmit() {
  if (!props.payload) return
  const name = studentName.value.trim() || '青少年学员'
  if (props.payload.mode === 'camp') {
    const track = props.payload.track
    const term = activeTermObj.value
    emit('confirm', {
      mode: 'camp',
      archiveType: '夏令营参训',
      studentName: name,
      title: `湖北省网球学校夏令营 · ${track.name}（${term.label}）`,
      subtitle: `${term.training} · ${track.schedule}`,
      instructor: '省网校夏令营核心教练组',
      scheduleText: `${term.label} ${term.training}`,
      location: '湖北省网球学校新校区',
      fee: track.price,
      summary:
        remark.value.trim() ||
        `已报名${term.label}（${term.training}）${track.name}，开营前一日16:00前报到并完成技术测试分组，参训出勤与训练日志将自动同步档案。`,
    })
    return
  }

  const coach = props.payload.coach
  const kindLabel = coach.kind === 'tech' ? '技术加训' : coach.kind === 'fitness' ? '体能加训' : '康复理疗'
  const rehab = coach.kind === 'rehab' ? activeRehabObj.value : null
  const scheduleText = `${selectedDate.value} ${selectedSlot.value}`
  emit('confirm', {
    mode: 'service',
    archiveType: kindLabel,
    studentName: name,
    title: rehab
      ? `校内康复理疗 · ${rehab.name}`
      : `校内${kindLabel} · ${coach.name}（${coach.levelBadge}）`,
    subtitle: `${scheduleText} · ${coach.location}`,
    instructor: `${coach.name}（${coach.levelBadge}）`,
    scheduleText,
    location: coach.location,
    fee: rehab ? rehab.price : coach.price,
    summary:
      remark.value.trim() ||
      (rehab
        ? `已预约${coach.name}开展「${rehab.name}」（${rehab.duration}），理疗评估与恢复建议完成后将自动归档供家长与教练组查看。`
        : `已预约${coach.name}开展1对1${kindLabel}（${coach.specialty.split('、').slice(0, 3).join('、')}），课后训练反馈自动写入成长档案。`),
  })
}
</script>

<template>
  <Teleport to="body">
    <div v-if="payload" class="scb-mask" @click.self="emit('close')">
      <div class="scb-dialog" role="dialog" aria-modal="true" aria-label="校内预约与报名确认">
        <header class="scb-head">
          <div>
            <span class="scb-eyebrow">
              {{ payload.mode === 'camp' ? '湖北省网球学校 · 夏令营在线报名' : '湖北省网球学校 · 校内专项在线预约' }}
            </span>
            <h3>
              {{
                payload.mode === 'camp'
                  ? payload.track.name
                  : `${payload.coach.name} · ${payload.coach.kind === 'tech' ? '技术加训' : payload.coach.kind === 'fitness' ? '体能加训' : '康复理疗'}`
              }}
            </h3>
          </div>
          <button type="button" class="scb-close" aria-label="关闭" @click="emit('close')">✕</button>
        </header>

        <div class="scb-body">
          <div class="scb-field">
            <label for="scb-student">参训学员姓名</label>
            <input id="scb-student" v-model="studentName" type="text" placeholder="请输入学员姓名" />
          </div>

          <template v-if="payload.mode === 'camp'">
            <div class="scb-field">
              <label>选择夏令营期次（每期 5 天）</label>
              <div class="scb-chip-grid">
                <button
                  v-for="term in SUMMER_CAMP.terms"
                  :key="term.label"
                  type="button"
                  class="scb-chip"
                  :class="{ active: selectedTerm === term.label }"
                  @click="selectedTerm = term.label"
                >
                  <strong>{{ term.label }}</strong>
                  <span>{{ term.training }}</span>
                </button>
              </div>
            </div>
            <div class="scb-info-box">
              <div><strong>训练内容：</strong>{{ payload.track.schedule }}（{{ payload.track.totalHours }}）</div>
              <div><strong>报到分组：</strong>{{ activeTermObj.checkin }}</div>
              <div><strong>在籍优惠：</strong>湖北省网球学校在籍学生训练费享八折优惠</div>
            </div>
          </template>

          <template v-else>
            <div v-if="payload.coach.kind === 'rehab'" class="scb-field">
              <label>选择校内康复理疗项目</label>
              <div class="scb-rehab-list">
                <button
                  v-for="item in SCHOOL_REHAB_ITEMS"
                  :key="item.id"
                  type="button"
                  class="scb-rehab-opt"
                  :class="{ active: selectedRehabId === item.id }"
                  @click="selectedRehabId = item.id"
                >
                  <strong>{{ item.name }}</strong>
                  <span>{{ item.duration }} · ¥{{ item.price }}</span>
                </button>
              </div>
            </div>

            <div class="scb-two-col">
              <div class="scb-field">
                <label for="scb-date">预约日期</label>
                <select id="scb-date" v-model="selectedDate">
                  <option v-for="d in BOOKING_DATES" :key="d.iso" :value="d.iso">{{ d.fullTitle }}</option>
                </select>
              </div>
              <div class="scb-field">
                <label for="scb-slot">预约时段</label>
                <select id="scb-slot" v-model="selectedSlot">
                  <option v-for="slot in CAMPUS_TIME_SLOTS" :key="slot" :value="slot">{{ slot }}</option>
                </select>
              </div>
            </div>

            <div class="scb-info-box">
              <div><strong>执教/理疗师：</strong>{{ payload.coach.name }}（{{ payload.coach.levelBadge }} · 从业{{ payload.coach.experienceYears }}年）</div>
              <div><strong>校内地点：</strong>{{ payload.coach.location }}</div>
              <div><strong>档案联动：</strong>预约确认后自动记录至孩子训练康复档案，学校后台同步跟踪</div>
            </div>
          </template>

          <div class="scb-field">
            <label for="scb-remark">训练/理疗重点备注（选填）</label>
            <input
              id="scb-remark"
              v-model="remark"
              type="text"
              :placeholder="
                payload.mode === 'camp'
                  ? '如：发球与底线相持强化 / 需校内住宿与营养合餐'
                  : payload.coach.kind === 'rehab'
                    ? '如：右肩发球后酸胀 / 赛后小腿肌肉放松'
                    : '如：反手稳定性提升 / 步法启动与核心力量'
              "
            />
          </div>
        </div>

        <footer class="scb-foot">
          <div class="scb-price-col">
            <span>预计费用</span>
            <strong>
              ¥{{ payload.mode === 'camp' ? payload.track.price : payload.coach.price }}
              <small>{{ payload.mode === 'camp' ? '/人/期' : payload.coach.unit }}</small>
            </strong>
          </div>
          <div class="scb-actions">
            <button type="button" class="btn-ghost" @click="emit('close')">取消</button>
            <button type="button" class="btn-primary" @click="handleSubmit">
              {{ payload.mode === 'camp' ? '确认报名并建档' : '确认预约并记入档案' }}
            </button>
          </div>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.scb-mask {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(11, 31, 24, 0.54);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.scb-dialog {
  width: min(560px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #fff;
  border: 1px solid #cde0d6;
  border-radius: 12px;
  box-shadow: 0 24px 56px rgba(9, 34, 25, 0.24);
}
.scb-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--line);
  background: #f5faf7;
}
.scb-eyebrow {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 4px;
}
.scb-head h3 {
  margin: 0;
  font-size: 19px;
  color: var(--ink);
}
.scb-close {
  border: 1px solid var(--line);
  background: #fff;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  color: var(--ink-2);
}
.scb-body {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.scb-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.scb-field label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-2);
}
.scb-field input,
.scb-field select {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #cadbd2;
  border-radius: 8px;
  font-size: 14px;
  color: var(--ink);
  background: #fff;
}
.scb-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.scb-chip-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.scb-chip,
.scb-rehab-opt {
  text-align: left;
  padding: 10px 12px;
  border: 1px solid #d2e2da;
  border-radius: 8px;
  background: #fafdfb;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.scb-chip strong,
.scb-rehab-opt strong {
  font-size: 13.5px;
  color: var(--ink);
}
.scb-chip span,
.scb-rehab-opt span {
  font-size: 12px;
  color: var(--ink-2);
}
.scb-chip.active,
.scb-rehab-opt.active {
  border-color: var(--primary);
  background: #e9f6ef;
}
.scb-rehab-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.scb-info-box {
  padding: 12px 14px;
  border-radius: 8px;
  background: #f5faf7;
  border: 1px solid #d7e7df;
  font-size: 12.8px;
  color: var(--ink-2);
  line-height: 1.65;
}
.scb-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px 18px;
  border-top: 1px solid var(--line);
}
.scb-price-col {
  display: flex;
  flex-direction: column;
}
.scb-price-col span {
  font-size: 12px;
  color: var(--ink-3);
}
.scb-price-col strong {
  font-size: 22px;
  color: var(--accent);
}
.scb-price-col small {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
}
.scb-actions {
  display: flex;
  gap: 8px;
}
@media (max-width: 560px) {
  .scb-two-col,
  .scb-chip-grid {
    grid-template-columns: 1fr;
  }
  .scb-foot {
    flex-direction: column;
    align-items: stretch;
  }
  .scb-actions {
    justify-content: flex-end;
  }
}
</style>
