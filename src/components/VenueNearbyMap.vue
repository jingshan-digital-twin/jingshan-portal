<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getRankedVenuePois, VENUE_POI_FILTERS, type MapPoiCategory } from '../mock/venuePois'
import type { CourtVenue } from '../types/portal'
import MapResultsLayout from './MapResultsLayout.vue'
import ServiceCircleMap from './ServiceCircleMap.vue'

const props = defineProps<{ venue: CourtVenue }>()
const emit = defineEmits<{ book: [] }>()
const ranges = ['1公里', '3公里', '5公里'] as const
const radius = ref<(typeof ranges)[number]>('1公里')
const category = ref<MapPoiCategory>('全部')
const selectedName = ref<string>()
const map = ref<InstanceType<typeof ServiceCircleMap>>()
const venues = computed(() => [props.venue])
const items = computed(() => getRankedVenuePois(props.venue, radius.value, category.value).map(poi => ({
  id: poi.name,
  title: poi.name,
  description: `${poi.category} · 距球场 ${poi.distanceText}`,
  highlight: `${poi.starLevel}星 · ${poi.rating.toFixed(1)}分`,
})))

function locate(name: string) {
  selectedName.value = name
  map.value?.openPoiLocation(name)
}

watch([radius, category], () => { selectedName.value = undefined })
</script>

<template>
  <div class="nearby-toolbar">
    <strong>周边设施 <small aria-live="polite">{{ items.length }} 家</small></strong>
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
  <MapResultsLayout :items="items" :selected-id="selectedName" list-label="球场周边设施"
    :empty-text="`${radius}内暂无${category === '全部' ? '周边' : category}设施`" @select="locate">
    <ServiceCircleMap ref="map" mode="courts" compact-height
      :venues="venues" :selected-venue="venue" :radius="radius" :poi-category="category"
      :selected-poi-name="selectedName" @select-poi="selectedName = $event" @book-venue="emit('book')" />
  </MapResultsLayout>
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
.nearby-toolbar small { color: var(--primary-dark); }
.nearby-toolbar label { display: flex; align-items: center; gap: 8px; margin-left: auto; font-size: 13px; }
.nearby-toolbar select { width: auto; }
</style>
