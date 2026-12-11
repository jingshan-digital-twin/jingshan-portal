<script setup lang="ts">
import PlacePhotoAlbum from './PlacePhotoAlbum.vue'
import { placeAlbum } from '../mock/photoAlbums'
import PlaceContactInfo from './PlaceContactInfo.vue'
import { HOTEL_PROFILES } from '../mock/details'
import StarText from './StarText.vue'
import { computed } from 'vue'
import { findVenuePoi } from '../mock/venuePois'
import { usePortalStore } from '../store/usePortalStore'
import type { DetailPagePayload } from '../types/portal'
import DetailLocationMap from './DetailLocationMap.vue'
import { resourceCatalog, resourceCategoryLabel } from '../data/resourceCatalog'
import { MAP_ICONS } from './portalMap'

const props = defineProps<{ selection: Extract<DetailPagePayload, { kind: 'map-point' }> }>()
const { closeDetailPage, openNavigation } = usePortalStore()
const point = computed(() => {
  const { id } = props.selection
  if (props.selection.source === 'shelter') {
    const shelter = resourceCatalog.find(row => row.code === '0605' && row.id === id)
    if (!shelter) return
    return {
      title: shelter.name, category: resourceCategoryLabel(shelter.code), icon: MAP_ICONS.serviceDesk,
      description: shelter.description, address: shelter.address || shelter.region, phone: undefined,
      lat: shelter.latitude ?? undefined, lng: shelter.longitude ?? undefined,
      highlight: shelter.fields['容纳人数'] ? `可容纳 ${shelter.fields['容纳人数']} 人` : '', starText: '',
    }
  }
  const poi = findVenuePoi(id)
  if (!poi) return
  return {
    title: poi.name,
    category: poi.category,
    icon: poi.badgeIcon,
    description: poi.desc,
    address: poi.address,
    phone: HOTEL_PROFILES.find(hotel => hotel.id === poi.hotelId && hotel.name.split('（')[0] === poi.name)?.phone,
    lat: poi.lat,
    lng: poi.lng,
    highlight: poi.priceOrMeta,
    starText: poi.starLevel && poi.rating !== undefined ? `${'★'.repeat(poi.starLevel)} ${poi.starLevel}星 · ${poi.rating.toFixed(1)}分` : '',
  }
})
const photos = computed(() => {
  const poi = findVenuePoi(props.selection.id)
  if (poi?.restaurantId) return poi.photo ? [poi.photo] : []
  return poi ? placeAlbum(poi.name, poi.photo) : []
})
function navigate() {
  const p = point.value
  if (p && p.lat !== undefined && p.lng !== undefined) openNavigation({ placeName: p.title, address: p.address, phone: p.phone, lat: p.lat, lng: p.lng, distance: '', driveMin: '', tip: '' })
}
</script>

<template>
  <main class="container stage-wrap">
    <button type="button" class="btn-ghost mb-16" @click="closeDetailPage">返回</button>
    <section v-if="point" class="card card-pad">
      <div class="flex-row mb-8" style="gap: 8px">
        <span class="tag green">{{ point.category }}</span>
        <span v-if="point.starText" class="tag gold"><StarText :text="point.starText" /></span>
      </div>
      <h1>{{ point.title }}</h1>
      <PlacePhotoAlbum v-if="photos.length" :title="point.title" :photos="photos" />
      <p>{{ point.description }}</p>
      <p class="flex-row"><strong>{{ point.highlight }}</strong></p>
      <PlaceContactInfo :address="point.address" :phone="point.phone" :on-navigate="point.lat !== undefined && point.lng !== undefined ? navigate : undefined" />
      <div v-if="point.lat !== undefined && point.lng !== undefined" class="mp-detail-map">
        <DetailLocationMap :title="point.title" :address="point.address" :icon="point.icon" :lat="point.lat" :lng="point.lng" @navigate="navigate" />
      </div>
    </section>
    <p v-else>未找到这个地图地点。</p>
  </main>
</template>

<style scoped>
.mp-detail-map {
  height: 360px;
  margin-top: 16px;
}
.mp-detail-map :deep(.dp-map-shell) {
  height: 100%;
}
</style>
