<script setup lang="ts">
import L from 'leaflet'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import MapResultsLayout from '../../components/MapResultsLayout.vue'
import { addPortalMapMarker, centerPortalMarker, createPortalMap, JINGSHAN_MAP_CENTER, setPortalMapTiles } from '../../components/portalMap'
import { BOOKING_DATES } from '../../mock/schedules'
import type { CourtVenue, MatchmakingGame } from '../../types/portal'

const props = defineProps<{
  games: MatchmakingGame[]
  venues: CourtVenue[]
}>()

const emit = defineEmits<{
  gameDetail: [game: MatchmakingGame]
  join: [gameId: string]
}>()

const canvas = ref<HTMLDivElement>()
const selectedId = ref<string>()
const basemapUnavailable = ref(false)
const markers = new Map<string, L.Marker>()
let map: L.Map | undefined
let markerLayer: L.LayerGroup | undefined

function roleIcon(role?: MatchmakingGame['matchRole']) {
  if (role === '同龄球友') return '👦'
  return '🤝'
}

const gamesList = computed(() => props.games.map((g) => {
  const dLabel = BOOKING_DATES.find((d) => d.iso === g.date)?.shortDate ?? g.date
  const role = g.matchRole ?? '本地球友'
  return {
    id: g.id,
    openDetail: () => emit('gameDetail', g),
    badge: role,
    level: `CUTR ${g.cutrBand}`,
    title: g.title,
    description: `时间：${dLabel}  ${g.startTime}–${g.endTime}`,
    location: `场馆：${g.venueName.split(' · ')[0]}`,
    highlight: g.joinedByMe ? '已预约' : g.feePerPerson ? `¥${g.feePerPerson}/人` : '免费',
  }
}))

function selectItem(id: string) {
  const marker = markers.get(id)
  if (marker) {
    centerPortalMarker(marker)
    marker.openPopup()
    selectedId.value = id

  }
}

function redrawMarkers() {
  if (!map || !markerLayer) return
  const previousSelection = selectedId.value
  map.closePopup()
  markerLayer.clearLayers()
  markers.clear()

  const venueMap = new Map(props.venues.map((v) => [v.id, v]))
  const venueOffsets = new Map<string, number>()

  for (const g of props.games) {
    const venue = venueMap.get(g.venueId)
    const baseLat = venue?.lat ?? JINGSHAN_MAP_CENTER[0]
    const baseLng = venue?.lng ?? JINGSHAN_MAP_CENTER[1]
    const idx = venueOffsets.get(g.venueId) ?? 0
    venueOffsets.set(g.venueId, idx + 1)
    const angle = idx * 1.45
    const lat = baseLat + Math.sin(angle) * 0.0022
    const lng = baseLng + Math.cos(angle) * 0.0028
    const role = g.matchRole ?? '本地球友'
    const dLabel = BOOKING_DATES.find((d) => d.iso === g.date)?.shortDate ?? g.date

    const marker = addPortalMapMarker(markerLayer, [lat, lng], {
      title: `${role} · ${g.title}`,
      icon: roleIcon(g.matchRole),
      label: `${role} · ¥${g.feePerPerson}`,
      photo: venue?.photo,
      description: `CUTR ${g.cutrBand} ｜ ${dLabel} ${g.startTime}-${g.endTime} ｜ 发起：${g.hostName} ｜ ${g.note}`,
      highlight: `${g.format} · 余 ${Math.max(0, g.maxPlayers - g.currentPlayers)} 位 · ¥${g.feePerPerson}/人`,
      actions: [
        { label: '查看详情', run: () => emit('gameDetail', g) },
        ...(g.joinedByMe || g.currentPlayers < g.maxPlayers ? [{
          label: g.joinedByMe ? '取消预约' : '立即预约',
          run: () => emit('join', g.id),
        }] : []),
      ],
    }, 420)
    marker.on('popupopen', () => { selectedId.value = g.id })
    marker.on('popupclose', () => {
      if (selectedId.value === g.id) selectedId.value = undefined
    })
    markers.set(g.id, marker)
  }

  if (markers.size) {
    const bounds = L.latLngBounds([...markers.values()].map((m) => m.getLatLng()))
    map.fitBounds(bounds, { padding: [46, 54], maxZoom: 15, animate: false })
  } else {
    map.setView(JINGSHAN_MAP_CENTER, 14)
  }
  if (previousSelection && markers.has(previousSelection)) {
    selectItem(previousSelection)
  }
}

onMounted(() => {
  if (!canvas.value) return
  map = createPortalMap(canvas.value, JINGSHAN_MAP_CENTER, 14)
  setPortalMapTiles(L.layerGroup().addTo(map), 'vector', (unavailable) => { basemapUnavailable.value = unavailable })
  markerLayer = L.layerGroup().addTo(map)
  redrawMarkers()
})

watch(() => [props.games, props.venues], redrawMarkers, { deep: true })
onUnmounted(() => map?.remove())
</script>

<template>
  <MapResultsLayout
    class="matchmaking-results"
    :items="gamesList"
    :selected-id="selectedId"
    list-label="同城约球匹配结果"
    empty-text="当前条件下暂无匹配约球对象"
    @select="selectItem"
  >
    <div class="mg-map-area">
      <div ref="canvas" class="mg-map-canvas" aria-label="同城约球匹配地图" />
      <div class="portal-map-legend" aria-label="约球地图图例">
        <span>👦 同龄球友</span>
        <span>🤝 本地球友</span>
      </div>
      <p v-if="basemapUnavailable" class="portal-map-notice" role="status">暂时无法加载地图底图</p>
    </div>
  </MapResultsLayout>
</template>

<style scoped>
.mg-map-area :deep(.portal-map-popup-body p) { white-space: pre-line; }
.mg-map-area { position: relative; min-width: 0; isolation: isolate; }
.mg-map-canvas { width: 100%; height: var(--results-map-height); background: #e8f1ed; }
</style>
