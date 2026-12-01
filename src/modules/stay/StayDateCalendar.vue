<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ arrival: string; departure: string; price?: number; today: string }>()
const emit = defineEmits<{ select: [arrival: string, departure: string] }>()
const dialog = ref<HTMLDialogElement>()
const start = ref('')
const end = ref('')
const pickingEnd = ref(false)
const nights = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86400000
const short = (date: string) => date.slice(5).replace('-', '/')
const months = computed(() => {
  const base = new Date(props.today + 'T12:00:00')
  return [0, 1].map(offset => {
    const first = new Date(base.getFullYear(), base.getMonth() + offset, 1)
    const year = first.getFullYear()
    const month = first.getMonth() + 1
    const count = new Date(year, month, 0).getDate()
    const prefix = year + '-' + String(month).padStart(2, '0') + '-'
    return { label: year + '年' + month + '月', skip: first.getDay(), days: Array.from({ length: count }, (_, i) => prefix + String(i + 1).padStart(2, '0')) }
  })
})
const lastDay = computed(() => months.value[1]!.days.at(-1))
function openCalendar() {
  start.value = props.arrival
  end.value = props.departure
  pickingEnd.value = false
  dialog.value?.showModal()
}
function pick(day: string) {
  if (pickingEnd.value && day > start.value) {
    end.value = day
    pickingEnd.value = false
  } else {
    start.value = day
    end.value = ''
    pickingEnd.value = true
  }
}
function confirm() {
  if (!end.value) return
  emit('select', start.value, end.value)
  dialog.value?.close()
}
</script>

<template>
  <button type="button" class="date-trigger" aria-haspopup="dialog" @click="openCalendar">
    <span><small>入住</small><strong>{{ short(arrival) }}</strong></span>
    <i aria-hidden="true">—</i>
    <span><small>离店</small><strong>{{ short(departure) }}</strong></span>
    <b>{{ nights(arrival, departure) }}晚</b>
  </button>
  <dialog ref="dialog" class="calendar" aria-label="住宿日期" @click.self="dialog?.close()">
    <div class="calendar-body">
      <header><h2>住宿日期</h2><button type="button" aria-label="关闭日历" @click="dialog?.close()">×</button></header>
      <p class="hint">{{ pickingEnd ? '请选择离店日期' : '请选择入住日期' }}<span v-if="price != null">所选房型 · ¥{{ price }}/晚</span></p>
      <div class="week"><span v-for="day in '日一二三四五六'" :key="day">{{ day }}</span></div>
      <div class="months">
        <section v-for="month in months" :key="month.label">
          <h3>{{ month.label }}</h3>
          <div class="days">
            <span v-for="n in month.skip" :key="'pad'+n" />
            <button v-for="day in month.days" :key="day" type="button"
              :disabled="day < today || (day === lastDay && !pickingEnd)"
              :aria-label="day" :aria-pressed="day === start || day === end"
              :class="{ edge: day === start || day === end, inside: day > start && day < end }" @click="pick(day)">
              <strong>{{ Number(day.slice(-2)) }}</strong>
              <small v-if="day === start">入住</small><small v-else-if="day === end">离店</small>
              <small v-else-if="day === today">今天</small><small v-else-if="price != null && day >= today && day !== lastDay">¥{{ price }}</small>
            </button>
          </div>
        </section>
      </div>
      <footer><span aria-live="polite">{{ short(start) }} 入住<span v-if="end"> · {{ short(end) }} 离店 · {{ nights(start, end) }}晚</span></span>
        <button type="button" class="btn-primary" :disabled="!end" @click="confirm">确定</button>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.date-trigger { display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 5px 14px; border: 1px solid var(--line); border-radius: 10px; background: #f7fbf9; color: var(--ink); cursor: pointer; }
.date-trigger span { display: grid; text-align: left; }
.date-trigger small, .date-trigger i { color: var(--ink-3); font-size: 12px; }
.date-trigger strong { font-size: 17px; font-variant-numeric: tabular-nums; }
.date-trigger b { color: var(--primary-dark); font-size: 13px; }
.calendar { position: fixed; inset: 0; margin: auto; width: min(460px, 100%); max-width: 100%; border: 0; border-radius: 18px; padding: 0; color: var(--ink); background: white; }
.calendar::backdrop { background: rgb(15 38 32 / 40%); }
.calendar-body { display: flex; flex-direction: column; max-height: 82dvh; }
.calendar header, .calendar footer, .hint { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 18px; }
.calendar h2 { font-size: 20px; }
.calendar header button { border: 0; background: transparent; font-size: 24px; cursor: pointer; }
.hint { padding-block: 8px; background: #f2f8f5; font-size: 13px; }
.hint span, .week, footer span { color: var(--ink-2); }
.week, .days { display: grid; grid-template-columns: repeat(7, minmax(0,1fr)); }
.week { padding: 10px 12px; text-align: center; font-size: 13px; border-bottom: 1px solid var(--line); }
.months { overflow-y: auto; padding: 0 12px 12px; }
.months h3 { padding: 12px 4px 8px; font-size: 17px; }
.days button { display: grid; align-content: center; justify-items: center; min-height: 48px; gap: 2px; border: 0; border-radius: 5px; background: transparent; cursor: pointer; color: var(--ink); }
.days small { font-size: 11px; }
.days button:disabled { opacity: .32; cursor: default; }
.days button.inside { background: #e7f5ed; }
.days button.edge { background: var(--primary); color: white; }
.calendar footer { border-top: 1px solid var(--line); font-size: 13px; }
.calendar footer button:disabled { opacity: .45; }
@media (max-width: 600px) { .calendar { margin: auto auto 0; border-radius: 18px 18px 0 0; } }
</style>
