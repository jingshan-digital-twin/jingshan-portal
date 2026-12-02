<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatDistanceMeters, getRankedVenuePois, haversineMeters, nearbyPoiKey, nearbyPoiSummary, radiusOptionToMeters, type NearbyPoi, VENUE_POI_FILTERS, type MapPoiCategory } from '../mock/venuePois'
import type { CourtVenue, HotelProfile } from '../types/portal'
import type { TourSpot } from '../mock/tourData'
import { usePortalStore } from '../store/usePortalStore'
import { MAP_ICONS } from './portalMap'
import MapResultsLayout from './MapResultsLayout.vue'
import ServiceCircleMap from './ServiceCircleMap.vue'

const props = defineProps<{ venue?: CourtVenue | null; hotel?: HotelProfile | null; spot?: TourSpot }>()
const { state } = usePortalStore()
const emit = defineEmits<{ book: [] }>()
const ranges = ['1公里', '3公里', '5公里'] as const
const radius = ref<(typeof ranges)[number]>('1公里')
const category = ref<MapPoiCategory>('全部')
const selectedName = ref<string>()
const map = ref<InstanceType<typeof ServiceCircleMap>>()
const venues = computed(() => props.venue ? [props.venue] : [])
const originLabel = computed(() => props.hotel ? '酒店' : props.spot ? '景区' : '球场')
const nearbyPois = computed<NearbyPoi[]>(() => {
  const origin = props.hotel ?? props.spot ?? props.venue
  if (!origin) return []
  const businesses = getRankedVenuePois(origin, radius.value, category.value)
  if (category.value !== '全部' && category.value !== '停车场') return businesses
  const parking = state.parkingLots.filter(lot => !lot.isCharger).map(lot => {
    const distanceMeters = haversineMeters(origin.lat, origin.lng, lot.lat, lot.lng)
    return {
      name: lot.name, address: lot.address, lat: lot.lat, lng: lot.lng,
      parkingId: lot.id, category: '停车场' as const, badgeIcon: MAP_ICONS.parking,
      distanceMeters, distanceText: formatDistanceMeters(distanceMeters),
      priceOrMeta: `剩余 ${lot.remain} / ${lot.total} 个车位`,
    }
  }).filter(lot => lot.distanceMeters <= radiusOptionToMeters(radius.value))
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
  return [...businesses, ...parking]
})
const items = computed(() => nearbyPois.value.map(poi => ({
  id: nearbyPoiKey(poi),
  title: poi.name,
  description: `${poi.category} · 距${originLabel.value} ${poi.distanceText}`,
  highlight: nearbyPoiSummary(poi),
})))

function locate(name: string) {
  selectedName.value = name
  map.value?.openPoiLocation(name)
}

watch([radius, category], () => { selectedName.value = undefined })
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
  <MapResultsLayout :items="items" :selected-id="selectedName" :list-label="`${originLabel}周边设施`"
    :empty-text="`${radius}内暂无${category === '全部' ? '周边' : category}设施`" @select="locate">
    <ServiceCircleMap ref="map" mode="courts" hide-poi-detail-action
      :nearby-pois="nearbyPois" :venues="venues" :selected-venue="venue" :selected-hotel="hotel" :selected-spot="spot" :radius="radius" :poi-category="category"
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
.nearby-toolbar label { display: flex; align-items: center; gap: 8px; margin-left: auto; font-size: 13px; }
.nearby-toolbar select { width: auto; }
</style>
