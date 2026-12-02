<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue'
import { resourceCatalog } from '../../data/resourceCatalog'
import { usePortalStore } from '../../store/usePortalStore'

const props = defineProps<{ embedded?: boolean }>()
const titleId = useId()

interface Partner {
  id?: string
  name: string
  gender: string
  service: string
  phone: string
  example?: boolean
  bio?: string
}

const previousPartners: Partner[] = [
  { name: '代万琼', gender: '女', service: '城市公交', phone: '15107261786',
    bio: '2022年起在京山市公共交通有限公司担任公交车驾驶员。她会等老年乘客坐稳后再启动车辆，途中也会提醒换座的乘客注意安全，曾多次收到乘客来电表扬。' },
  { name: '张强', gender: '男', service: '城市公交', phone: '13872640158', example: true },
  { name: '梁诗明', gender: '男', service: '城市公交', phone: '15707244860', example: true },
  { name: '陈松', gender: '男', service: '出租车', phone: '15908696004', example: true },
]

const drivers = resourceCatalog.filter(row => row.code === '0404')
const partners: Partner[] = drivers.map(row => {
  const prior = previousPartners.find(person => person.name === row.name)
  const type = row.fields['类型']
  const service = type === '出租' ? '出租车' : type === '公交' ? '城市公交' : type
  return {
    ...prior, id: row.id, name: row.name, gender: prior?.gender ?? '', phone: prior?.phone ?? '',
    service: service || prior?.service || '出行服务', bio: row.description || prior?.bio,
  }
})
partners.push(...previousPartners.filter(person => !drivers.some(row => row.name === person.name)))
const { state } = usePortalStore()
const selected = ref<Partner>()
const dialog = ref<HTMLDialogElement>()
const feedback = ref('')

function showPartner(partner: Partner) {
  selected.value = partner
  feedback.value = ''
  copiedPhone.value = ''
  dialog.value?.showModal()
}

function displayPhone(phone: string) {
  return phone ? [phone.slice(0, 3), phone.slice(3, 7), phone.slice(7)].join(' ') : '暂未提供'
}

const copiedPhone = ref('')
watch(() => state.moduleQuery, async query => {
  if (props.embedded) return
  const id = new URLSearchParams(query).get('driver')
  const person = id && partners.find(p => p.id === id)
  if (person) {
    await nextTick()
    showPartner(person)
  }
}, { immediate: true })
async function copyPhone(phone: string) {
  copiedPhone.value = phone
  try {
    await navigator.clipboard.writeText(phone)
    feedback.value = '号码已复制'
  } catch {
    feedback.value = '请选中号码手动复制'
  }
}
</script>

<template>
  <section class="partners" :class="{ compact: props.embedded }">
    <header class="section-heading"><h2>优质出行官</h2><span>{{ partners.length }} 位伙伴</span></header>
    <div class="partner-layout">
      <article v-for="person in partners" :key="person.id || person.name" class="partner-card">
        <div class="identity">
          <span class="service-badge">
            <span aria-hidden="true">{{ person.service === '出租车' ? '🚕' : '🚌' }}</span>
            {{ person.service }}
          </span>
          <h3>{{ person.name }} <small>{{ person.gender }}</small></h3>
        </div>
        <div class="phone-block">
          <small>联系电话</small>
          <strong>{{ displayPhone(person.phone) }}</strong>
        </div>
        <div class="card-actions">
          <button type="button" class="profile-link" :aria-label="'查看' + person.name + '的介绍'" @click="showPartner(person)">查看介绍 <span aria-hidden="true">›</span></button>
          <button v-if="person.example" type="button" class="call" @click="copyPhone(person.phone)">
            {{ copiedPhone === person.phone && feedback === '号码已复制' ? '已复制' : '复制号码' }}
          </button>
          <button v-else type="button" class="call" disabled>电话联系</button>
        </div>
        <small v-if="copiedPhone === person.phone && feedback" role="status" :class="{ 'sr-only': feedback === '号码已复制' }">{{ feedback }}</small>
      </article>
    </div>
    <dialog ref="dialog" :aria-labelledby="titleId" @click="($event.target === dialog) && dialog?.close()">
      <div v-if="selected" class="profile">
        <button class="close" type="button" aria-label="关闭介绍" @click="dialog?.close()">×</button>
        <div class="identity">
          <span class="avatar" aria-hidden="true">{{ selected.name[0] }}</span>
          <div><h3 :id="titleId">{{ selected.name }} <small>{{ selected.gender }}</small></h3><p>{{ selected.service }}</p></div>
        </div>
        <template v-if="selected.bio"><h4>服务介绍</h4><p>{{ selected.bio }}</p></template>
        <h4>联系电话</h4>
        <p class="number">{{ displayPhone(selected.phone) }}</p>
        <div class="contact-actions">
          <button class="btn-ghost" :disabled="!selected.phone" @click="copyPhone(selected.phone)">复制号码</button>
          <button v-if="!selected.example" type="button" class="call" disabled>电话联系</button>
        </div>
        <small role="status">{{ feedback }}</small>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.partners { container-type: inline-size; width: 100%; min-width: 0; box-sizing: border-box; padding: clamp(16px, 2.4vw, 30px); border: 1px solid var(--line); border-radius: 18px; background: #fff; color: #19352e; }
.section-heading, .identity, .contact-actions { display: flex; align-items: center; gap: 12px; }
.section-heading { align-items: baseline; margin-bottom: 18px; }
.section-heading h2 { margin: 0; font-size: 22px; }
.section-heading span, .identity small, .phone-block small { font-size: 12px; font-weight: 400; color: #607169; }
.partner-layout { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.partner-card { display: flex; flex-direction: column; min-width: 0; padding: 19px; border: 1px solid #dae5df; border-radius: 14px; background: linear-gradient(155deg, #f4f9f6, #fff 55%); }
.avatar { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: #dfede5; color: #286447; font-size: 20px; font-weight: 600; }
.partner-card .identity { align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 6px; }
.partner-card .identity h3 { margin-left: auto; }
.service-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 6px; color: #286447; background: #dfede5; font-size: 13px; font-weight: 600; }
.identity h3 { margin: 0; font-size: 18px; line-height: 1.45; }
.identity p { margin: 2px 0 0; color: #52675b; font-size: 13px; }
.phone-block { display: grid; gap: 4px; margin: 19px 0 16px; }
.phone-block strong { font: 600 21px/1.25 Arial, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: .015em; user-select: all; }
.card-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 12px; border-top: 1px solid #e3ebe6; }
.profile-link { padding: 8px 0; border: 0; color: #486154; background: transparent; font-size: 13px; }
.profile-link span { margin-left: 2px; }
.profile-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.call { display: inline-flex; align-items: center; justify-content: center; min-width: 80px; padding: 8px 12px; border: 0; border-radius: 8px; background: #e9f3ed; color: #165a40; font-size: 13px; line-height: 20px; font-weight: 600; text-decoration: none; }
.call:hover { background: #dcece2; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.partners :is(a,button):focus-visible { outline: 2px solid #167553; outline-offset: 3px; }
@container (max-width: 900px) { .partner-layout { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 450px) { .partner-layout { grid-template-columns: 1fr; } }
.compact { padding: 12px; align-self: start; }
.compact .section-heading { margin-bottom: 10px; }
.compact .section-heading h2 { font-size: 18px; }
.compact .partner-layout { grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr)); gap: 8px; }
.compact .partner-card { padding: 10px; border-radius: 8px; }
.compact .partner-card .identity { align-items: center; gap: 4px; }
.compact .partner-card h3 { font-size: 15px; }
.compact .service-badge { font-size: 12px; padding: 2px 5px; }
.compact .phone-block { gap: 1px; margin: 6px 0; }
.compact .phone-block strong { font-size: 16px; }
.compact .card-actions { padding-top: 5px; gap: 4px; }
.compact .card-actions button { min-height: 28px; font-size: 12px; padding-block: 3px; }
.compact .card-actions .call { min-width: 0; padding-inline: 7px; }
.partners dialog { margin: auto; padding: 0; width: min(420px,calc(100vw - 32px)); border: 1px solid var(--line); border-radius: 16px; color: var(--ink); }
.partners dialog::backdrop { background: #142b2559; }
.profile { position: relative; padding: 24px; }
.profile h4 { margin: 20px 0 6px; }
.profile p { line-height: 1.7; }
.profile .number { font-variant-numeric: tabular-nums; user-select: all; }
.close { position: absolute; right: 12px; top: 12px; border: 0; border-radius: 50%; width: 30px; height: 30px; font-size: 20px; background: #edf4ef; }
.contact-actions { margin-top: 12px; }
</style>
