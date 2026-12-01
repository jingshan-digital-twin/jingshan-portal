<script setup lang="ts">
import { recommendationStars } from './hotelRecommendation'
import L from 'leaflet'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import MapBasemapSwitch from '../../components/MapBasemapSwitch.vue'
import MapResultsLayout from '../../components/MapResultsLayout.vue'
import {
  addPortalMapMarker, centerPortalMarker,
  createPortalMap,
  JINGSHAN_MAP_CENTER,
  MAP_ICONS,
  mapNavigationActions,
  setPortalMapTiles,
  type MapBasemap,
} from '../../components/portalMap'
import type { HotelProfile, HotelRoom } from '../../types/portal'

const props = defineProps<{
  listings: { hotel: HotelProfile; room: HotelRoom; location: string }[]
}>()
const emit = defineEmits<{
  detail: [hotelId: string, roomId: string]
}>()

const canvas = ref<HTMLDivElement>()
const selectedId = ref<string>()
const baseType = ref<MapBasemap>('vector')
const basemapUnavailable = ref(false)
const markers = new Map<string, L.Marker>()
let map: L.Map | undefined
let tileLayer: L.LayerGroup | undefined
let markerLayer: L.LayerGroup | undefined
let focusedMarker: L.Marker | null = null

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

function selectHotel(id: string) {
  const marker = markers.get(id)
  if (!marker) return
  if (focusedMarker && focusedMarker !== marker) {
    focusedMarker.getElement()?.classList.remove('is-focused')
  }
  focusedMarker = marker
  marker.getElement()?.classList.add('is-focused')
  centerPortalMarker(marker)
  marker.openPopup()
}

function redrawMarkers() {
  if (!map || !markerLayer) return
  const previousSelection = selectedId.value
  map.closePopup()
  markerLayer.clearLayers()
  markers.clear()
  focusedMarker = null

  for (const { hotel, room, location } of props.listings) {
    const totalRemain = hotel.rooms.reduce((sum, r) => sum + r.remaining, 0)
    const stars = '★'.repeat(recommendationStars(hotel.rating)).padEnd(5, '☆')
    const marker = addPortalMapMarker(markerLayer, [hotel.lat, hotel.lng], {
      title: hotel.name,
      icon: MAP_ICONS.hotel,
      tone: 'hotel',
      label: `¥${room.eventPrice}起`,
      photo: hotel.photo,
      description: `京网推荐 ${stars} ${hotel.rating.toFixed(1)} · ${location}`,
      highlight: `余 ${totalRemain} 间 · ¥${room.eventPrice}${room.leaseUnit ?? '/晚'}起`,
      actions: [
        { label: '详情与选房', run: () => emit('detail', hotel.id, room.id) },
        ...mapNavigationActions(hotel.name, hotel.lat, hotel.lng),
      ],
    }, hotel.rating >= 4.9 ? 400 : 300)
    marker.on('popupopen', () => {
      selectedId.value = hotel.id
      if (focusedMarker && focusedMarker !== marker) {
        focusedMarker.getElement()?.classList.remove('is-focused')
      }
      focusedMarker = marker
      marker.getElement()?.classList.add('is-focused')
    })
    marker.on('popupclose', () => {
      if (selectedId.value === hotel.id) selectedId.value = undefined
      if (focusedMarker === marker) {
        marker.getElement()?.classList.remove('is-focused')
        focusedMarker = null
      }
    })
    markers.set(hotel.id, marker)
  }

  if (markers.size) {
    const bounds = L.latLngBounds([...markers.values()].map((marker) => marker.getLatLng()))
    map.fitBounds(bounds, { padding: [52, 64], maxZoom: 15, animate: false })
  } else {
    map.setView(JINGSHAN_MAP_CENTER, 14)
  }
  if (previousSelection) selectHotel(previousSelection)
}

function updateBasemap() {
  if (tileLayer) {
    setPortalMapTiles(tileLayer, baseType.value, (unavailable) => { basemapUnavailable.value = unavailable })
  }
}

onMounted(() => {
  if (!canvas.value) return
  map = createPortalMap(canvas.value, JINGSHAN_MAP_CENTER, 14)
  tileLayer = L.layerGroup().addTo(map)
  markerLayer = L.layerGroup().addTo(map)
  updateBasemap()
  redrawMarkers()
})

watch(baseType, updateBasemap)
watch(() => props.listings, redrawMarkers)
onUnmounted(() => map?.remove())
</script>

<template>
  <MapResultsLayout
    class="property-map-results"
    :items="items"
    :selected-id="selectedId"
    list-label="地图住宿列表"
    empty-text="没有符合条件的住宿"
    @select="selectHotel"
  >
    <div class="stay-map-area" :class="{ 'portal-map-is-vector': baseType === 'vector' }">
      <div ref="canvas" class="stay-map-canvas" aria-label="京山住宿地图" />
      <MapBasemapSwitch v-model="baseType" />
      <div class="portal-map-legend" aria-label="地图图例">
        <span class="legend-item">
          <i class="legend-dot" style="background: #2563eb" />
          <span>京网推荐住宿</span>
        </span>
      </div>
      <p v-if="basemapUnavailable" class="portal-map-notice" role="status">暂时无法加载地图底图</p>
    </div>
  </MapResultsLayout>
</template>

<style scoped>
.property-map-results :deep(.map-result-highlight) { display: block; text-align: right; }
.stay-map-area { position: relative; min-width: 0; isolation: isolate; overflow: hidden; }
.stay-map-canvas { width: 100%; height: var(--results-map-height); background: #e8f1ed; }
</style>
