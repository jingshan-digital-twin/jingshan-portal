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

const props = defineProps<{ selection: Extract<DetailPagePayload, { kind: 'map-point' }> }>()
const { closeDetailPage, openNavigation } = usePortalStore()
const point = computed(() => {
  const { id } = props.selection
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
    starText: `${'★'.repeat(poi.starLevel)} ${poi.starLevel}星 · ${poi.rating.toFixed(1)}分`,
  }
})
const photos = computed(() => {
  const poi = findVenuePoi(props.selection.id)
  return poi ? placeAlbum(poi.name, poi.photo) : []
})
function navigate() {
  const p = point.value
  if (p) openNavigation({ placeName: p.title, address: p.address, phone: p.phone, lat: p.lat, lng: p.lng, distance: '', driveMin: '', tip: '' })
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
      <PlaceContactInfo :address="point.address" :phone="point.phone" :on-navigate="navigate" />
      <DetailLocationMap :title="point.title" :address="point.address" :icon="point.icon" :lat="point.lat" :lng="point.lng" @navigate="navigate" />
    </section>
    <p v-else>未找到这个地图地点。</p>
  </main>
</template>
