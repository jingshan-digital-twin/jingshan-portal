<script setup lang="ts">
import { ref, watch } from 'vue'
import type roster from '../../mock/practicePartners.json'
const props = defineProps<{ partner: (typeof roster)[number] }>()
const copyStatus = ref('')
watch(() => props.partner, () => { copyStatus.value = '' })

async function copyPhone() {
  const phone = props.partner.phone
  try {
    await navigator.clipboard.writeText(phone)
    if (phone === props.partner.phone) copyStatus.value = '号码已复制'
  } catch {
    if (phone === props.partner.phone) copyStatus.value = '请选中号码手动复制'
  }
}
</script>
<template>
  <article class="coach">
    <header>
      <img :src="partner.photo" :alt="partner.name" />
      <div><h3>{{ partner.name }}</h3><p>{{ partner.role }}</p>
        <strong>{{ partner.qualifications.find(q => q.startsWith('NTRP')) }}</strong>
      </div>
    </header>
    <section v-if="partner.club && partner.club !== partner.role"><h4>训练场馆</h4><p>{{ partner.club }}</p></section>
    <p v-if="partner.bio">{{ partner.bio }}</p>
    <section v-if="partner.skills"><h4>擅长项目</h4><div class="skills"><span v-for="skill in partner.skills.split('·')" :key="skill">{{ skill }}</span></div></section>
    <section v-if="partner.qualifications.some(q => !q.startsWith('NTRP'))"><h4>专业资历</h4><ul><li v-for="q in partner.qualifications.filter(q => !q.startsWith('NTRP'))" :key="q">{{ q }}</li></ul></section>
    <section v-if="partner.achievements.length"><h4>经历与成绩</h4><ul><li v-for="line in partner.achievements" :key="line">{{ line }}</li></ul></section>

    <section v-if="partner.phone" class="contact-card">
      <div><h4>联系方式</h4><span class="phone">{{ partner.phone }}</span></div>
      <div class="contact-actions">
        <button type="button" @click="copyPhone">复制</button>
        <a :href="'tel:' + partner.phone">电话联系</a>
      </div>
      <small v-if="copyStatus" role="status">{{ copyStatus }}</small>
    </section>
  </article>
</template>
<style scoped>
.coach { display:grid; gap:16px; color:var(--ink); }
header { display:flex; align-items:center; gap:16px; }
img { width:76px; height:92px; object-fit:cover; object-position:center 25%; border-radius:10px; }
h3 { font-size:21px; }
h4 { font-size:15px; margin-bottom:4px; }
p,li { color:var(--ink-2); line-height:1.75; }
ul { padding-left:1.25em; margin:0; }
strong { color:var(--primary); }
.contact-card { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px 16px; padding:14px 16px; border:1px solid var(--line); border-radius:12px; background:#f7fbf9; }
.contact-card h4 { border-left:3px solid var(--primary); padding-left:7px; }
.phone { font-variant-numeric:tabular-nums; user-select:all; }
.contact-actions,.skills { display:flex; flex-wrap:wrap; gap:8px; }
.contact-actions > * { display:inline-flex; align-items:center; justify-content:center; min-height:38px; padding:0 16px; border-radius:99px; font-size:14px; font-weight:700; }
.contact-actions button { background:white; color:var(--primary); border:1px solid var(--line); cursor:pointer; }
.contact-actions a { background:var(--primary); color:white; text-decoration:none; }
.contact-card small { flex-basis:100%; color:var(--ink-2); }
.skills span { border-radius:6px; background:#eef5f1; color:#285d49; padding:4px 10px; font-size:14px; }
</style>
