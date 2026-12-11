<script setup lang="ts">
import { SCHOOL_BASIC } from '../../data/schoolProfile'

defineEmits<{ viewAdmissions: []; consult: [] }>()
</script>

<template>
  <aside class="registration" aria-label="招生报名">
    <img :src="SCHOOL_BASIC.registrationQr" alt="湖北省网球学校2026年预招生登记二维码" width="120" height="120">
    <div>
      <h2>招生报名</h2>
      <p>微信扫码填写 2026 年预招生登记信息</p>
      <div class="phone">
        招生热线 <a :href="`tel:${SCHOOL_BASIC.hotline.replace(/-/g, '')}`">{{ SCHOOL_BASIC.hotline }}</a>
      </div>
      <small>{{ SCHOOL_BASIC.hotlineHours }}</small>
    </div>
    <div class="actions">
      <button type="button" class="btn-primary" @click="$emit('viewAdmissions')">查看招生计划</button>
      <button type="button" class="btn-ghost" @click="$emit('consult')">在线招生咨询</button>
    </div>
  </aside>
</template>

<style scoped>
.registration {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 18px;
  padding: 16px 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-left: 4px solid var(--primary);
  border-radius: 0 0 4px 4px;
}
.registration img { display: block; object-fit: contain; }
h2 { font-size: 20px; }
p, small { color: var(--ink-2); }
p { font-size: 14px; margin: 3px 0 8px; }
.phone { font-size: 14px; }
.phone a { color: var(--primary); font-weight: 700; text-decoration: none; white-space: nowrap; }
.actions { display: flex; gap: 8px; }
@media (max-width: 720px) {
  .registration { grid-template-columns: auto minmax(0, 1fr); padding: 12px; gap: 12px; }
  .registration img { width: 100px; height: 100px; }
  .actions { grid-column: 1 / -1; }
  .actions button { flex: 1; }
}
</style>
