<script setup lang="ts">
import { computed, watch } from 'vue'
import type { PortalOrder } from '../types/portal'
import { HOTEL_PROFILES } from '../mock/details'
import { TOUR_SPOTS } from '../mock/tourData'
import { getRegistrationEvent } from '../mock/tournamentRegistration'
import { NEARBY_BUSINESS_POIS } from '../mock/venuePois'
import { dismissReservation } from '../store/reservationFlow'
import { usePortalStore } from '../store/usePortalStore'
import VenueNearbyMap from './VenueNearbyMap.vue'

const props = defineProps<{ order: PortalOrder }>()
const { state, openVenueDetail } = usePortalStore()

// Older receipts stored display names rather than place identifiers.
function matchName<T extends { name: string }>(items: T[], text: string) {
  const normalize = (name: string) => name.split('（')[0]!.trim().replace(/^京山市?/, '').replace('风景区', '景区')
  const candidates = items.map(item => ({ item, name: normalize(item.name) }))
    .filter(({ name }) => name.length >= 3 && normalize(text).includes(name))
    .sort((a, b) => b.name.length - a.name.length)
  return candidates[0]?.item
}

const origin = computed(() => {
  const order = props.order
  if (order.category === '商品') return
  const event = order.tournamentEntry && getRegistrationEvent(order.tournamentEntry.eventId)
  const venueId = order.venueId ?? event?.venueId
  const venue = state.courts.find(item => item.id === venueId)
  if (venue) return { venue }
  if (order.category === '住宿') {
    const hotel = matchName(HOTEL_PROFILES.filter(h => h.hasLocation !== false), order.title)
    if (hotel) return { hotel }
  }
  const location = event?.venue || order.title + ' ' + order.subtitle
  const court = matchName(state.courts, location)
  if (court) return { venue: court }
  const spot = matchName(TOUR_SPOTS.filter(s => s.hasLocation !== false), location)
  if (spot) return { spot }
  const poi = matchName(NEARBY_BUSINESS_POIS.filter(p => !p.exampleLocation), location)
  if (poi) return { place: { ...poi, id: poi.resourceId || poi.name } }
})

watch(() => [state.activeDetail, state.actionModal, state.parkingDetailId], () => dismissReservation(), { deep: false })
function bookVenue() {
  const venue = origin.value?.venue
  if (venue) {
    dismissReservation()
    openVenueDetail(venue.id)
  }
}
</script>

<template>
  <section class="order-nearby">
    <h3>周边业态</h3>
    <VenueNearbyMap v-if="origin" v-bind="origin" @book="bookVenue" />
    <p v-else>此订单暂无关联地点。</p>
  </section>
</template>

<style scoped>
.order-nearby { min-width: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 13px; background: white; }
.order-nearby h3 { margin: 0; padding: 13px 16px; font-size: 17px; }
.order-nearby > p { padding: 16px; border-radius: 8px; color: var(--ink-2); background: var(--bg); }
.order-nearby :deep(.nearby-toolbar) { border-inline: 0; padding: 8px 12px; }
.order-nearby :deep(.map-results-layout) { border: 0; --map-list-width: clamp(178px, 30%, 230px); }
.order-nearby :deep(.map-results-canvas) { --results-map-height: clamp(320px, min(59dvh, calc(100dvh - 250px)), 600px); }
@media (max-width: 760px) {
  .order-nearby :deep(.map-results-canvas) { --results-map-height: 300px; grid-row: 1; }
}
</style>
