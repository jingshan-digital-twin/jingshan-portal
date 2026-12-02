<script setup lang="ts">
import { VENUE_POI_FILTERS, type MapPoiCategory } from '../mock/venuePois'

const category = defineModel<MapPoiCategory>('category', { required: true })
const radius = defineModel<'1公里' | '3公里' | '5公里'>('radius', { required: true })
const ranges = ['1公里', '3公里', '5公里'] as const
</script>

<template>
  <div class="nearby-toolbar">
    <div class="nearby-categories" role="group" aria-label="业态分类">
      <button
        v-for="item in VENUE_POI_FILTERS"
        :key="item.value"
        type="button"
        :aria-pressed="category === item.value"
        @click="category = item.value"
      >{{ item.label }}</button>
    </div>
    <label>服务范围
      <select v-model="radius" class="dd-select">
        <option v-for="range in ranges" :key="range">{{ range }}</option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.nearby-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-bottom: 0;
  background: #f6fbf9;
}
.nearby-categories { display: flex; flex-wrap: wrap; gap: 6px; }
.nearby-categories button {
  padding: 5px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #fff;
  color: var(--ink-2);
  font-size: 13px;
}
.nearby-categories button:hover { border-color: var(--primary); }
.nearby-categories button[aria-pressed="true"] {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
.nearby-toolbar label { display: flex; align-items: center; gap: 8px; margin-left: auto; font-size: 13px; }
.nearby-toolbar select { width: auto; }
</style>
