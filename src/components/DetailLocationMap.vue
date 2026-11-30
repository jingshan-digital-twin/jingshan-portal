<script setup lang="ts">
import L from 'leaflet'
import type { PackageStop } from '../mock/tourData'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import MapBasemapSwitch from './MapBasemapSwitch.vue'
import { addPortalMapMarker, centerPortalMarker, createPortalMap, JINGSHAN_MAP_CENTER, MAP_ICONS, setPortalMapTiles, type MapBasemap } from './portalMap'

const props = defineProps<{
  stops?: PackageStop[]
  title: string
  address: string
  lat?: number
  lng?: number
  icon?: string
  photo?: string
}>()

const emit = defineEmits<{ navigate: [id: string]; select: [id: string | undefined] }>()
const mapEl = ref<HTMLDivElement>()
const baseType = ref<MapBasemap>('vector')
const basemapUnavailable = ref(false)
const center = computed<L.LatLngTuple>(() => [
  props.lat ?? JINGSHAN_MAP_CENTER[0],
  props.lng ?? JINGSHAN_MAP_CENTER[1],
])

let map: L.Map | undefined
let tileLayers: L.LayerGroup | undefined
let markerLayer: L.LayerGroup | undefined
const markers = new Map<string, L.Marker>()

function recenter() {
  if (!map || !markers.size) return
  map.closePopup()
  const positions = Array.from(markers.values(), marker => marker.getLatLng())
  if (positions.length === 1) map.setView(positions[0]!, 15)
  else map.fitBounds(L.latLngBounds(positions), { padding: [50, 50], maxZoom: 15 })
  emit('select', undefined)
}

function renderPin() {
  if (!map || !markerLayer) return
  markerLayer.clearLayers()
  markers.clear()
  const stops = props.stops ?? [{
    id: 'location', name: props.title, address: props.address, photo: props.photo,
    lat: center.value[0], lng: center.value[1],
  }]
  if (!props.stops) {
    L.circle(center.value, {
      radius: 320, color: '#0d7a58', weight: 1.5, fillOpacity: 0.1, interactive: false,
    }).addTo(markerLayer)
  }
  for (const stop of stops) {
    const marker = addPortalMapMarker(markerLayer, [stop.lat, stop.lng], {
      title: stop.name, label: stop.name, icon: props.icon ?? MAP_ICONS.location,
      photo: stop.photo, description: stop.address,
      actions: [{ label: '导航前往', run: () => emit('navigate', stop.id) }],
    })
    marker.on('popupopen', () => emit('select', stop.id))
    markers.set(stop.id, marker)
  }
  recenter()
}

function showLocation(id = 'location') {
  const marker = markers.get(id)
  if (!marker) return
  centerPortalMarker(marker)
  marker.openPopup()
}

defineExpose({ showLocation })

function updateBasemap() {
  if (tileLayers) {
    setPortalMapTiles(tileLayers, baseType.value, (unavailable) => { basemapUnavailable.value = unavailable })
  }
}

onMounted(() => {
  if (!mapEl.value) return
  map = createPortalMap(mapEl.value, center.value, 15)
  tileLayers = L.layerGroup().addTo(map)
  markerLayer = L.layerGroup().addTo(map)
  updateBasemap()
  renderPin()
})

watch(baseType, updateBasemap)
watch(() => [center.value, props.title, props.address, props.icon, props.photo, props.stops], renderPin)
onUnmounted(() => map?.remove())
</script>

<template>
  <div class="dp-map-shell">
    <div ref="mapEl" class="dp-map-canvas" :aria-label="`${title}位置地图`" />
    <MapBasemapSwitch v-model="baseType">
      <button type="button" class="btn-ghost" @click="recenter">回到中心</button>
    </MapBasemapSwitch>
    <p v-if="basemapUnavailable" class="portal-map-notice" role="status">暂时无法加载地图底图</p>
  </div>
</template>
