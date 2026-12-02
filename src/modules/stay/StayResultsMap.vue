<script setup lang="ts">
import { getNearbyServicePois } from '../../mock/venuePois'
import { usePortalStore } from '../../store/usePortalStore'
import ServiceCircleMap from '../../components/ServiceCircleMap.vue'
import { computed, nextTick, ref } from 'vue'
import MapResultsLayout from '../../components/MapResultsLayout.vue'
import type { HotelProfile, HotelRoom } from '../../types/portal'

const props = defineProps<{
  listings: { hotel: HotelProfile; room: HotelRoom; location: string }[]
}>()
const emit = defineEmits<{
  detail: [hotelId: string, roomId: string]
}>()

const { state } = usePortalStore()
const radius = '1公里'
const chosenId = ref<string>()
const selectedHotel = computed(() => props.listings.find(entry => entry.hotel.id === chosenId.value)?.hotel ?? props.listings[0]?.hotel)
const nearbyPois = computed(() => selectedHotel.value
  ? getNearbyServicePois(selectedHotel.value, radius, '全部', state.parkingLots)
  : [])
const map = ref<InstanceType<typeof ServiceCircleMap>>()

const items = computed(() => props.listings.map(({ hotel, room, location }) => ({
  id: hotel.id,
  title: hotel.name,
  openDetail: () => emit('detail', hotel.id, room.id),
  photo: hotel.photo,
  rating: hotel.rating.toFixed(1),
  description: `${hotel.reviewCount}条点评`,
  location,
  highlight: `¥${room.eventPrice}${room.leaseUnit ?? '/晚'}起`,
})))

async function selectHotel(id: string) {
  chosenId.value = id
  await nextTick()
  map.value?.openHotelLocation(id)
}
</script>

<template>
  <MapResultsLayout
    class="property-map-results"
    :items="items"
    :selected-id="selectedHotel?.id"
    list-label="地图住宿列表"
    empty-text="没有符合条件的住宿"
    @select="selectHotel"
  >
    <div>
      <div v-if="selectedHotel" class="stay-map-heading">📍 {{ selectedHotel.name }}</div>
      <ServiceCircleMap ref="map" mode="courts" :radius="radius" :nearby-pois="nearbyPois" :selected-hotel="selectedHotel"
        :hotel-listings="listings" @select-hotel="selectHotel" @hotel-detail="(id, room) => emit('detail', id, room)" />
    </div>
  </MapResultsLayout>
</template>

<style scoped>
.property-map-results :deep(.map-result-highlight) { display: block; text-align: right; }
.stay-map-heading { padding: 12px 16px; background: #fafdfc; border-bottom: 1px solid var(--line); font-weight: 800; }
</style>
