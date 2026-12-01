<script setup lang="ts">
import { ref } from 'vue'

interface Partner {
  name: string
  gender: string
  service: string
  phone?: string
  masked?: string
  bio?: string
}

const partners: Partner[] = [
  { name: '代万琼', gender: '女', service: '城市公交', phone: '15107261786',
    bio: '2022年起在京山市公共交通有限公司担任公交车驾驶员。她会等老年乘客坐稳后再启动车辆，途中也会提醒换座的乘客注意安全，曾多次收到乘客来电表扬。' },
  { name: '张强', gender: '男', service: '城市公交', masked: '346****158' },
  { name: '梁诗明', gender: '男', service: '城市公交', masked: '135****4860' },
  { name: '陈松', gender: '男', service: '出租车' },
]

const selected = ref<Partner>()
const dialog = ref<HTMLDialogElement>()
const feedback = ref('')

function showPartner(partner: Partner) {
  selected.value = partner
  feedback.value = ''
  dialog.value?.showModal()
}

function displayPhone(partner: Partner) {
  return partner.phone?.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') ?? partner.masked ?? '暂无号码'
}

async function copyPhone(phone: string) {
  try {
    await navigator.clipboard.writeText(phone)
    feedback.value = '号码已复制'
  } catch {
    feedback.value = '请选中号码手动复制'
  }
}
</script>

<template>
  <section class="partners">
    <header><h2>优质出行官</h2><span>{{ partners.length }} 位伙伴</span></header>
    <div class="partner-grid">
      <article v-for="person in partners" :key="person.name">
        <div class="identity">
          <span class="avatar" aria-hidden="true">{{ person.name[0] }}</span>
          <div><h3>{{ person.name }} <small>{{ person.gender }}</small></h3><p>{{ person.service }}</p></div>
        </div>
        <button type="button" class="profile-link" @click="showPartner(person)">查看介绍 ›</button>
        <footer>
          <span>{{ displayPhone(person) }}</span>
          <a v-if="person.phone" class="call" :href="'tel:' + person.phone">电话联系</a>
        </footer>
      </article>
    </div>
    <dialog ref="dialog" aria-labelledby="partner-title" @click="($event.target === dialog) && dialog?.close()">
      <div v-if="selected" class="profile">
        <button class="close" type="button" aria-label="关闭介绍" @click="dialog?.close()">×</button>
        <div class="identity">
          <span class="avatar" aria-hidden="true">{{ selected.name[0] }}</span>
          <div><h3 id="partner-title">{{ selected.name }} <small>{{ selected.gender }}</small></h3><p>{{ selected.service }}</p></div>
        </div>
        <template v-if="selected.bio"><h4>服务介绍</h4><p>{{ selected.bio }}</p></template>
        <h4>联系方式</h4>
        <p class="number">{{ selected.phone ?? selected.masked ?? '暂无号码' }}</p>
        <div v-if="selected.phone" class="contact-actions">
          <button class="btn-ghost" @click="copyPhone(selected.phone)">复制号码</button>
          <a class="call" :href="'tel:' + selected.phone">电话联系</a>
        </div>
        <small role="status">{{ feedback }}</small>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.partners { padding: 22px; border: 1px solid var(--line); border-radius: 14px; background: white; }
.partners header, .partners footer, .identity, .contact-actions { display: flex; align-items: center; gap: 12px; }
.partners header, .partners footer { justify-content: space-between; }
.partners header { margin-bottom: 16px; }
.partners h2 { font-size: 21px; }
.partners header span, .identity p, .identity small, .partners footer span { color: var(--ink-2); font-size: 13px; font-weight: 400; }
.partner-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,230px),1fr)); gap: 12px; }
.partners article { display: flex; flex-direction: column; padding: 16px; border: 1px solid var(--line); border-radius: 12px; }
.avatar { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px; background: #e7f3ec; color: #176746; font-size: 23px; font-weight: 650; }
.identity h3 { font-size: 18px; line-height: 1.5; }
.profile-link { align-self: start; margin: 12px 0; padding: 4px 0; color: var(--primary); background: transparent; border: 0; }
.partners footer { min-height: 44px; padding-top: 10px; border-top: 1px solid var(--line); }
.call { display: inline-flex; align-items: center; padding: 7px 14px; color: white; background: var(--primary); border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none; }
.partners dialog { margin: auto; padding: 0; width: min(420px,calc(100vw - 32px)); border: 1px solid var(--line); border-radius: 16px; color: var(--ink); }
.partners dialog::backdrop { background: #142b2559; }
.profile { position: relative; padding: 24px; }
.profile h4 { margin: 20px 0 6px; }
.profile p { line-height: 1.7; }
.profile .number { font-variant-numeric: tabular-nums; user-select: all; }
.close { position: absolute; right: 12px; top: 12px; border: 0; border-radius: 50%; width: 30px; height: 30px; font-size: 20px; background: #edf4ef; }
.contact-actions { margin-top: 12px; }
@media (max-width:760px) { .partners { width: calc(100vw - 40px); padding: 15px; } }
</style>
