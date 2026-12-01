<script setup lang="ts">
defineProps<{ address?: string; phone?: string; onNavigate?: () => void }>()
</script>

<template>
  <dl class="place-contact">
    <dt>具体位置</dt><dd class="address-row">
      <span>{{ address || '暂无地址' }}</span>
      <button v-if="onNavigate" type="button" class="contact-nav" @click="onNavigate"><span aria-hidden="true">➤</span> 导航</button>
    </dd>
    <dt>联系电话</dt><dd><a v-if="phone" :href="`tel:${phone}`">{{ phone }}</a><span v-else>暂无电话</span></dd>
  </dl>
</template>

<style scoped>
.place-contact { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 8px 14px; align-items: baseline; margin: 8px 0 12px; }
.place-contact dt { color: var(--ink-2); font-size: 14px; }
.place-contact dd { margin: 0; overflow-wrap: anywhere; font-size: 15px; font-weight: 600; }
.place-contact a { color: var(--primary-dark); }
.address-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 10px; }
.contact-nav { display: inline-flex; align-items: center; gap: 5px; min-height: 32px; padding: 4px 13px; border: 0; border-radius: 7px; background: #087452; color: white; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.contact-nav span { transform: rotate(-40deg); }
.contact-nav:hover { background: #055b40; }
.contact-nav:focus-visible { outline: 2px solid #087452; outline-offset: 3px; }
</style>
