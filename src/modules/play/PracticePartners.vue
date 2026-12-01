<script setup lang="ts">
import type roster from '../../mock/practicePartners.json'
defineProps<{ partner: (typeof roster)[number] }>()
</script>
<template>
  <article class="coach">
    <header>
      <img :src="partner.photo" :alt="partner.name" />
      <div><h3>{{ partner.name }}</h3><p>{{ partner.club }} · {{ partner.role }}</p>
        <strong>{{ partner.qualifications.find(q => q.startsWith('NTRP')) }}</strong>
      </div>
    </header>
    <p v-if="partner.bio">{{ partner.bio }}</p>
    <section><h4>擅长项目</h4><p>{{ partner.skills.split('·').join('、') }}</p></section>
    <section><h4>专业资历</h4><ul><li v-for="q in partner.qualifications.filter(q => !q.startsWith('NTRP'))" :key="q">{{ q }}</li></ul></section>
    <section v-if="partner.achievements.length"><h4>经历与成绩</h4><ul><li v-for="line in partner.achievements" :key="line">{{ line }}</li></ul></section>
    <section><h4>联系电话</h4><a :href="'tel:' + partner.phone">{{ partner.phone }}</a></section>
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
strong,a { color:var(--primary); }
</style>
