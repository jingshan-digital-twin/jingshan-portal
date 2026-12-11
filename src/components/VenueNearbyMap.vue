<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { getNearbyServicePois, nearbyPoiKey, nearbyPoiSummary, type NearbyPoi, type MapPoiCategory } from '../mock/venuePois'
import type { CourtVenue, HotelProfile } from '../types/portal'
import type { TourSpot } from '../mock/tourData'
import { usePortalStore } from '../store/usePortalStore'
import NearbyFilters from './NearbyFilters.vue'
import MapResultsLayout from './MapResultsLayout.vue'
import ServiceCircleMap from './ServiceCircleMap.vue'

const props = defineProps<{
  venue?: CourtVenue | null
  hotel?: HotelProfile | null
  spot?: TourSpot
  place?: Pick<CourtVenue, 'id' | 'name' | 'lat' | 'lng' | 'address'> & { photo?: string }
  placeLabel?: string
  placeIcon?: string
}>()
const { state } = usePortalStore()
const emit = defineEmits<{ book: [] }>()
const ranges = ['1公里', '3公里', '5公里'] as const
const radius = ref<(typeof ranges)[number]>('1公里')
const category = ref<MapPoiCategory>('全部')
const selectedName = ref<string>()
const map = ref<InstanceType<typeof ServiceCircleMap>>()
const venues = computed(() => props.venue ? [props.venue] : [])
const originLabel = computed(() => props.placeLabel ?? (props.hotel ? '酒店' : props.spot ? '景区' : props.place ? '订单地点' : '球场'))
const nearbyPois = computed<NearbyPoi[]>(() => {
  const origin = props.hotel ?? props.spot ?? props.venue ?? props.place
  if (!origin) return []
  return getNearbyServicePois(origin, radius.value, category.value, state.parkingLots)
})
const items = computed(() => nearbyPois.value.map(poi => ({
  id: nearbyPoiKey(poi),
  title: poi.name,
  description: `${poi.category} · 距${originLabel.value} ${poi.distanceText}`,
  highlight: nearbyPoiSummary(poi),
  openDetail: () => map.value?.openPoiDetail(poi),
})))

async function locate(name: string) {
  if (!nearbyPois.value.some(poi => nearbyPoiKey(poi) === name)) {
    category.value = '全部'
    await nextTick()
  }
  if (!nearbyPois.value.some(poi => nearbyPoiKey(poi) === name)) {
    radius.value = '3公里'
    await nextTick()
  }
  if (!nearbyPois.value.some(poi => nearbyPoiKey(poi) === name)) {
    radius.value = '5公里'
    await nextTick()
  }
  selectedName.value = name
  await nextTick()
  map.value?.openPoiLocation(name)
}

function focusVenueFacility(kind: 'parking' | 'charger') {
  selectedName.value = undefined
  map.value?.focusVenueFacility(kind)
}
defineExpose({ focusVenueFacility, locate })

watch([radius, category], () => { selectedName.value = undefined })
</script>

<template>
  <NearbyFilters v-model:category="category" v-model:radius="radius" />
  <MapResultsLayout :items="items" :selected-id="selectedName" :list-label="`${originLabel}周边设施`"
    :empty-text="`${radius}内暂无${category === '全部' ? '周边' : category}设施`" @select="locate">
    <ServiceCircleMap ref="map" mode="courts"
      :nearby-pois="nearbyPois" :venues="venues" :selected-venue="venue" :selected-hotel="hotel" :selected-spot="spot" :selected-place="place" :place-label="placeLabel" :place-icon="placeIcon" :radius="radius" :poi-category="category"
      :selected-poi-name="selectedName" @select-poi="selectedName = $event" @book-venue="emit('book')" />
  </MapResultsLayout>
</template>
