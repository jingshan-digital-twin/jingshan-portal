<script setup lang="ts">
import PlaceContactInfo from './PlaceContactInfo.vue'
import PlayerWizard from './PlayerWizard.vue'
import { divisionAgeRule, eligibility, playerAge, type PlayerProfile } from '../store/playerProfiles'
import StarText from './StarText.vue'
import L from 'leaflet'
import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue'
import { HOTEL_PROFILES } from '../mock/details'
import { restaurantDetail, restaurants } from '../mock/restaurants'
import { findRestaurant } from '../data/restaurantCatalog'
import { getTournamentEntries, getOpenTournamentDivisions, getOpenTournamentOptions, getRegistrationEvent, getTournamentStay } from '../mock/tournamentRegistration'
import { TOUR_PACKAGES } from '../mock/tourData'
import { formatDistanceMeters, getRankedVenuePois, haversineMeters } from '../mock/venuePois'
import { usePortalStore } from '../store/usePortalStore'
import MapBasemapSwitch from './MapBasemapSwitch.vue'
import {
  addMapBadgeLabel,
  addPortalMapMarker, centerPortalMarker,
  createPortalMap,
  MAP_ICONS,
  mapNavigationActions,
  setPortalMapTiles,
  type MapBasemap,
  type MapPinTone,
} from './portalMap'

type RecTab = 'stay' | 'food' | 'transit'

interface MapItemRef {
  marker: L.Marker
  lat: number
  lng: number
  icon: string
  name: string
  meta: string
  meters: number
}

interface FocusedHudInfo {
  icon: string
  name: string
  meta: string
}

const {
  state,
  currentAccount,
  players,
  registerYouthTournament,
  hasTournamentPackage,
  bookTournamentPackage,
  openHotelDetail,
  openPhoto,
  openNavigation,
  openDetailPage,
  switchModule,
} = usePortalStore()

const spaPackage = TOUR_PACKAGES.find((item) => item.id === 'pkg-spa-3d')!

const dialog = ref<HTMLDialogElement>()
const playerField = ref<HTMLSelectElement>()
const addingPlayer = ref(false)
const selectedIds = ref<string[]>([])
const successHeading = ref<HTMLElement>()
const mapContainer = ref<HTMLDivElement>()
const listPanel = ref<HTMLDivElement>()

const activeTab = ref<RecTab>('stay')
const baseType = ref<MapBasemap>('vector')
const basemapUnavailable = ref(false)
const selectedItemId = ref('')
const focusedHud = ref<FocusedHudInfo | null>(null)
const roomChoices = ref<Record<string, string>>({})
const receipt = ref<{ id: string; groupName: string; player: string }>()
const showSuccessNotice = ref(false)
const registrationPending = ref(false)
const packagePending = ref(false)

const form = reactive({
  eventId: '',
  groupId: '',
  addPackage: false,
})

const event = computed(() => getRegistrationEvent(form.eventId))
const venue = computed(() => state.courts.find((court) => court.id === event.value?.venueId))
const venueShortName = computed(() => (venue.value?.name.split('（')[0] ?? event.value?.venue ?? '比赛场馆'))
const eventChoices = computed(() => getOpenTournamentOptions(state.orders).map((item) => item.event))
const divisions = computed(() => (event.value ? getOpenTournamentDivisions(event.value, state.orders) : []))
const division = computed(() => divisions.value.find((item) => item.id === form.groupId))
const ageRule = computed(() => division.value && divisionAgeRule(division.value.name))
const selectedPlayers = computed(() => players.value.filter(p => selectedIds.value.includes(p.id)))
const groupEntries = computed(() => getTournamentEntries(state.orders, form.eventId, form.groupId))
function unavailable(p: PlayerProfile) {
  if (!division.value || !event.value) return '请先选择可报名组别'
  if (groupEntries.value.some(e => e.playerId ? e.playerId === p.id : e.playerName === p.name)) return '已报名此组'
  return eligibility(p, division.value, event.value.dateRange.slice(0, 10))
}
const remaining = computed(() => division.value?.maxPlayers === undefined ? Infinity : division.value.maxPlayers - division.value.enrolled - groupEntries.value.length)
const canSubmit = computed(() => selectedPlayers.value.length > 0 && selectedPlayers.value.length <= remaining.value && selectedPlayers.value.every(p => !unavailable(p)))
watch([() => form.eventId, () => form.groupId], () => {
  selectedIds.value = selectedIds.value.filter(id => players.value.some(p => p.id === id && !unavailable(p)))
})
function useNewPlayer(id: string) {
  addingPlayer.value = false
  const player = players.value.find(p => p.id === id)
  if (player && !unavailable(player)) selectedIds.value.push(id)
}
const stay = computed(() => getTournamentStay(event.value?.dateRange ?? ''))
const stayDateShort = computed(() => `${stay.value.checkIn.slice(5)} — ${stay.value.checkOut.slice(5)}（${stay.value.nights}晚）`)
const stayLabel = computed(() => `${stay.value.checkIn} 入住 — ${stay.value.checkOut} 离店（${stay.value.nights} 晚）`)

const packageOrder = computed(() => ({
  title: spaPackage.title,
  subtitle: `${stayLabel.value} · ${spaPackage.includes.join(' · ')}`,
  amount: spaPackage.price,
  fields: [
    { label: '出行日期', value: stayLabel.value },
    { label: '套餐内容', value: spaPackage.includes.join(' · ') },
  ],
}))
const packageOrdered = computed(() => hasTournamentPackage(packageOrder.value))

watch(divisions, (groups) => {
  if (!receipt.value && !groups.some((group) => group.id === form.groupId)) form.groupId = groups[0]?.id ?? ''
})

// 1. 周边住宿（按评分优先 → 赛事优惠 → 距离最近，自动推荐最高分网球主题酒店）
const nearbyHotels = computed(() => {
  if (!venue.value) return []
  return HOTEL_PROFILES.flatMap((hotel) => {
    const distance = haversineMeters(venue.value!.lat, venue.value!.lng, hotel.lat, hotel.lng)
    const rooms = hotel.rooms.filter((room) => room.remaining > 0 && room.leaseUnit !== '/周' && room.leaseUnit !== '/月')
    const room = rooms.find((item) => item.name.includes('网球主题')) ?? rooms[0]
    if (!room || distance > 3500) return []
    const highlightTag = hotel.facilities.find((f) => /摆渡|步行|私汤|穿线/.test(f)) ?? hotel.category
    return [{
      id: `stay:${hotel.id}`,
      hotel,
      rooms,
      room,
      distance,
      distanceLabel: formatDistanceMeters(distance),
      totalRemain: rooms.reduce((sum, item) => sum + item.remaining, 0),
      stars: hotel.rating >= 4.9 ? '★★★★★' : '★★★★☆',
      highlightTag,
      review: hotel.reviews[0],
    }]
  }).sort((a, b) =>
    b.hotel.rating - a.hotel.rating
    || Number(b.hotel.category === '赛事优惠') - Number(a.hotel.category === '赛事优惠')
    || a.distance - b.distance,
  )
})

type HotelEntry = (typeof nearbyHotels.value)[number]
const roomFor = (entry: HotelEntry) => entry.rooms.find((room) => room.id === roomChoices.value[entry.hotel.id]) ?? entry.room

// 2. 附近特色美食（合并3公里内高评分特色餐饮）
const nearbyFoods = computed(() => {
  if (!venue.value) return []
  const pois = getRankedVenuePois(venue.value, '3公里', '美食')
  return pois.map((poi) => {
    const restaurant = poi.restaurantId ? findRestaurant(poi.restaurantId) : undefined
    const matchedShop = restaurant?.example ?? restaurants.find((shop) =>
      shop.name.includes(poi.name.slice(0, 4)) || poi.name.includes(shop.name.slice(0, 4)),
    )
    return {
      id: `food:${poi.restaurantId || poi.resourceId || poi.name}`,
      poi,
      shop: matchedShop,
      name: poi.name,
      rating: poi.rating ?? matchedShop?.rating ?? restaurants[0]!.rating,
      starLevel: poi.starLevel ?? 4,
      priceText: poi.priceOrMeta,
      tag: poi.tag ?? restaurant?.badge ?? (matchedShop?.cat === '联盟85折' ? '票根85折' : '特色美食'),
      dishes: matchedShop?.dishes.slice(0, 3) ?? [poi.desc.split('，')[0] ?? '京山特色'],
      distance: poi.distanceMeters,
      distanceLabel: poi.distanceText,
      lat: poi.lat,
      lng: poi.lng,
      address: poi.address,
      photo: poi.photo || matchedShop?.photo,
    }
  })
})

type FoodEntry = (typeof nearbyFoods.value)[number]

// 3. 周边停车场与充电桩
const nearbyParking = computed(() => {
  if (!venue.value) return []
  return state.parkingLots
    .map((lot) => {
      const distance = haversineMeters(venue.value!.lat, venue.value!.lng, lot.lat, lot.lng)
      return {
        id: `lot:${lot.id}`,
        lot,
        distance,
        distanceLabel: formatDistanceMeters(distance),
      }
    })
    .sort((a, b) => a.distance - b.distance)
})

type ParkingEntry = (typeof nearbyParking.value)[number]

// 4. 高铁接驳方案（锚定当前比赛场馆）
const shuttleRoutes = computed(() => {
  const court = venue.value
  const targetName = venueShortName.value
  const stopLat = (court?.lat ?? 31.0218) - 0.0008
  const stopLng = (court?.lng ?? 113.1195) + 0.0022
  const stop2Lat = (court?.lat ?? 31.0218) + 0.0011
  const stop2Lng = (court?.lng ?? 113.1195) + 0.0014
  return [
    {
      id: 'shuttle:line-1',
      name: '高铁免费摆渡 1 线',
      badge: '票根免费',
      route: `高铁京山南站 ⇄ ${targetName}东门`,
      schedule: '每20分钟一班 · 约15分钟直达',
      stopName: `${targetName}东门摆渡站`,
      address: `京山南站出站口专属候车区 → ${targetName}东门`,
      lat: stopLat,
      lng: stopLng,
      distance: court ? haversineMeters(court.lat, court.lng, stopLat, stopLng) : 220,
    },
    {
      id: 'shuttle:line-b',
      name: '网旅温泉接驳专线 B',
      badge: '票根免费',
      route: `京山南站 ⇄ ${targetName} ⇄ 天沐温泉`,
      schedule: '每30分钟一班 · 约18分钟',
      stopName: `${targetName}温泉专线停靠点`,
      address: `京山南站 / ${targetName}东门公交站`,
      lat: stop2Lat,
      lng: stop2Lng,
      distance: court ? haversineMeters(court.lat, court.lng, stop2Lat, stop2Lng) : 180,
    },
  ]
})

type ShuttleEntry = (typeof shuttleRoutes.value)[number]

const tabLegend = computed(() => [
  { label: '比赛场馆', color: '#0b7352', active: true },
  { label: '住宿', color: '#2563eb', active: activeTab.value === 'stay' },
  { label: '餐饮', color: '#e85525', active: activeTab.value === 'food' },
  { label: '停车/接驳', color: '#0891b2', active: activeTab.value === 'transit' },
])

let map: L.Map | undefined
let tileLayers: L.LayerGroup | undefined
let overlayLayer: L.LayerGroup | undefined
let focusLayer: L.LayerGroup | undefined
const itemMarkers = new Map<string, MapItemRef>()
let activeFocusedMarker: L.Marker | null = null
let resizeTimer: number | undefined

function destroyMap() {
  if (resizeTimer) window.clearTimeout(resizeTimer)
  resizeTimer = undefined
  map?.remove()
  map = undefined
  tileLayers = undefined
  overlayLayer = undefined
  focusLayer = undefined
  itemMarkers.clear()
  activeFocusedMarker = null
  focusedHud.value = null
}

function clearFocusHighlight() {
  focusLayer?.clearLayers()
  if (activeFocusedMarker) {
    activeFocusedMarker.getElement()?.classList.remove('is-focused')
    activeFocusedMarker = null
  }
  focusedHud.value = null
  selectedItemId.value = ''
}

function formatTravelTag(meters: number): string {
  const distText = formatDistanceMeters(meters)
  if (meters <= 750) return `${distText} · 步行${Math.max(2, Math.round(meters / 75))}分`
  return `${distText} · 驾车${Math.max(2, Math.round(meters / 450))}分`
}

function drawFocusConnector(targetLat: number, targetLng: number, meters: number) {
  if (!focusLayer || !venue.value) return
  const from: L.LatLngTuple = [venue.value.lat, venue.value.lng]
  const to: L.LatLngTuple = [targetLat, targetLng]

  L.polyline([from, to], {
    color: '#0b7352',
    weight: 7,
    opacity: 0.16,
    lineCap: 'round',
    interactive: false,
  }).addTo(focusLayer)

  L.polyline([from, to], {
    color: '#0b7352',
    weight: 2.8,
    dashArray: '7 7',
    opacity: 0.92,
    lineCap: 'round',
    interactive: false,
  }).addTo(focusLayer)

  const mid: L.LatLngTuple = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  addMapBadgeLabel(focusLayer, mid, formatTravelTag(meters), 'distance')
}

async function scrollCardIntoView(id: string) {
  await nextTick()
  const list = listPanel.value
  const card = list?.querySelector<HTMLElement>(`[data-rec-id="${CSS.escape(id)}"]`)
  if (!list || !card) return
  const listBounds = list.getBoundingClientRect()
  const cardBounds = card.getBoundingClientRect()
  if (cardBounds.top < listBounds.top || cardBounds.bottom > listBounds.bottom) {
    list.scrollTop += cardBounds.top - listBounds.top - 8
  }
}

function focusMapItem(id: string, shouldFrame = true, scrollList = false) {
  const entry = itemMarkers.get(id)
  if (!entry) return
  focusLayer?.clearLayers()
  if (activeFocusedMarker) {
    activeFocusedMarker.getElement()?.classList.remove('is-focused')
    activeFocusedMarker = null
  }
  selectedItemId.value = id
  activeFocusedMarker = entry.marker
  entry.marker.getElement()?.classList.add('is-focused')
  entry.marker.setZIndexOffset(2200)
  drawFocusConnector(entry.lat, entry.lng, entry.meters)
  focusedHud.value = {
    icon: entry.icon,
    name: entry.name,
    meta: entry.meta,
  }
  if (shouldFrame) {
    centerPortalMarker(entry.marker)
  }
  if (!entry.marker.isPopupOpen()) {
    entry.marker.openPopup()
  }
  if (scrollList) void scrollCardIntoView(id)
}

function resetMapView() {
  clearFocusHighlight()
  map?.closePopup()
  if (!map || !venue.value) return
  const points: L.LatLngTuple[] = [[venue.value.lat, venue.value.lng]]
  for (const item of itemMarkers.values()) {
    points.push([item.lat, item.lng])
  }
  if (points.length > 1) {
    map.fitBounds(L.latLngBounds(points), { padding: [46, 52], maxZoom: 16, animate: true, duration: 0.35 })
  } else {
    map.setView([venue.value.lat, venue.value.lng], 15)
  }
}

function renderActiveOverlays() {
  if (!map || !overlayLayer || !venue.value) return
  const court = venue.value
  const center: L.LatLngTuple = [court.lat, court.lng]

  overlayLayer.clearLayers()
  clearFocusHighlight()
  itemMarkers.clear()

  // 3公里赛场服务圈（外层柔和光晕 + 虚线圆 + 北缘标签）
  const ringMeters = activeTab.value === 'transit' ? 1500 : 3000
  L.circle(center, {
    radius: ringMeters,
    color: '#10b981',
    weight: 7,
    opacity: 0.14,
    fill: false,
    interactive: false,
  }).addTo(overlayLayer)

  L.circle(center, {
    radius: ringMeters,
    color: '#0b7352',
    weight: 2,
    dashArray: '8 6',
    fillColor: '#10b981',
    fillOpacity: 0.06,
    interactive: false,
  }).addTo(overlayLayer)

  const northLat = center[0] + ringMeters / 111320
  addMapBadgeLabel(
    overlayLayer,
    [northLat, center[1]],
    ringMeters === 1500 ? '赛场1.5km交通圈' : '赛场3公里服务圈',
    'radius',
  )

  // 锚定比赛场馆
  addPortalMapMarker(overlayLayer, center, {
    title: venueShortName.value,
    label: '比赛场馆',
    icon: MAP_ICONS.court,
    tone: 'court',
    pulse: true,
    description: court.address,
    highlight: event.value?.dateText ?? '赛场锚点',
    photo: court.photo,
    actions: mapNavigationActions(venueShortName.value, court.lat, court.lng),
  }, 850)

  const fitPoints: L.LatLngTuple[] = [center]

  if (activeTab.value === 'stay') {
    for (const entry of nearbyHotels.value) {
      const { id, hotel, room, stars, distanceLabel, totalRemain, distance } = entry
      fitPoints.push([hotel.lat, hotel.lng])
      const marker = addPortalMapMarker(overlayLayer, [hotel.lat, hotel.lng], {
        title: hotel.name,
        label: `¥${room.eventPrice} · 余${totalRemain}间`,
        icon: MAP_ICONS.hotel,
        tone: 'hotel',
        compact: nearbyHotels.value.length > 5,
        photo: hotel.photo,
        description: `京网推荐 ${stars} ${hotel.rating.toFixed(1)} · 距赛场 ${distanceLabel}`,
        highlight: `¥${room.eventPrice}/晚 · 余 ${totalRemain} 间`,
        actions: [
          { label: '详情与选房', run: () => viewHotel(entry) },
          ...mapNavigationActions(hotel.name, hotel.lat, hotel.lng),
        ],
      }, hotel.rating >= 4.9 ? 420 : 320)

      itemMarkers.set(id, {
        marker,
        lat: hotel.lat,
        lng: hotel.lng,
        icon: MAP_ICONS.hotel,
        name: hotel.name,
        meta: `★${hotel.rating.toFixed(1)} · 余${totalRemain}间 · ${distanceLabel}`,
        meters: distance,
      })
      marker.on('click', () => focusMapItem(id, false, true))
    }
  } else if (activeTab.value === 'food') {
    for (const entry of nearbyFoods.value) {
      fitPoints.push([entry.lat, entry.lng])
      const marker = addPortalMapMarker(overlayLayer, [entry.lat, entry.lng], {
        title: entry.name,
        label: `${entry.name.slice(0, 6)} · ${entry.rating.toFixed(1)}`,
        icon: MAP_ICONS.food,
        tone: 'food',
        compact: nearbyFoods.value.length > 6,
        photo: entry.photo,
        description: `${entry.tag} · ${entry.dishes.join(' / ')} · 距赛场 ${entry.distanceLabel}`,
        highlight: `${entry.starLevel}星 · ★${entry.rating.toFixed(1)} · ${entry.priceText}`,
        actions: [
          { label: '查看', run: () => viewFood(entry) },
          ...mapNavigationActions(entry.name, entry.lat, entry.lng),
        ],
      }, entry.starLevel === 5 ? 420 : 320)

      itemMarkers.set(entry.id, {
        marker,
        lat: entry.lat,
        lng: entry.lng,
        icon: MAP_ICONS.food,
        name: entry.name,
        meta: `★${entry.rating.toFixed(1)} · ${entry.priceText} · ${entry.distanceLabel}`,
        meters: entry.distance,
      })
      marker.on('click', () => focusMapItem(entry.id, false, true))
    }
  } else {
    for (const entry of nearbyParking.value) {
      const { lot, distance, distanceLabel, id } = entry
      const tone: MapPinTone = lot.isCharger ? 'charger' : 'parking'
      const icon = lot.isCharger ? MAP_ICONS.charger : MAP_ICONS.parking
      const remainLabel = lot.isCharger ? `闲${lot.remain}桩` : `剩${lot.remain}位`
      fitPoints.push([lot.lat, lot.lng])
      const marker = addPortalMapMarker(overlayLayer, [lot.lat, lot.lng], {
        title: lot.name,
        label: remainLabel,
        icon,
        tone,
        description: `${lot.note} · ${lot.address}`,
        highlight: `${remainLabel} · 距赛场 ${distanceLabel}`,
        actions: mapNavigationActions(lot.name, lot.lat, lot.lng),
      }, 400)

      itemMarkers.set(id, {
        marker,
        lat: lot.lat,
        lng: lot.lng,
        icon,
        name: lot.name,
        meta: `${remainLabel} · ${distanceLabel}`,
        meters: distance,
      })
      marker.on('click', () => focusMapItem(id, false, true))
    }

    for (const s of shuttleRoutes.value) {
      fitPoints.push([s.lat, s.lng])
      const marker = addPortalMapMarker(overlayLayer, [s.lat, s.lng], {
        title: s.name,
        label: s.name.replace('高铁', ''),
        icon: MAP_ICONS.shuttle,
        tone: 'charger',
        description: `${s.route} · ${s.schedule}`,
        highlight: s.badge,
        actions: mapNavigationActions(s.stopName, s.lat, s.lng),
      }, 440)

      itemMarkers.set(s.id, {
        marker,
        lat: s.lat,
        lng: s.lng,
        icon: MAP_ICONS.shuttle,
        name: s.name,
        meta: `${s.badge} · ${formatDistanceMeters(s.distance)}`,
        meters: s.distance,
      })
      marker.on('click', () => focusMapItem(s.id, false, true))
    }
  }

  if (fitPoints.length > 1) {
    map.fitBounds(L.latLngBounds(fitPoints), { padding: [46, 52], maxZoom: 16, animate: false })
  } else {
    map.setView(center, 15, { animate: false })
  }
}

function updateBasemap() {
  if (tileLayers) {
    setPortalMapTiles(tileLayers, baseType.value, (unavailable) => { basemapUnavailable.value = unavailable })
  }
}

function initAnchorMap(canvas: HTMLDivElement) {
  const court = venue.value
  if (!court) return
  const center: L.LatLngTuple = [court.lat, court.lng]
  map = createPortalMap(canvas, center, 15)
  map.options.zoomSnap = 0.5
  tileLayers = L.layerGroup().addTo(map)
  overlayLayer = L.layerGroup().addTo(map)
  focusLayer = L.layerGroup().addTo(map)
  updateBasemap()
  renderActiveOverlays()

  // Dialog 从 700px 切换为 1140px 后重新校正 Leaflet 容器尺寸，防止底图瓦片空白
  resizeTimer = window.setTimeout(() => {
    if (!map) return
    map.invalidateSize({ animate: false })
    if (!selectedItemId.value) {
      const points: L.LatLngTuple[] = [[court.lat, court.lng]]
      for (const item of itemMarkers.values()) points.push([item.lat, item.lng])
      if (points.length > 1) {
        map.fitBounds(L.latLngBounds(points), { padding: [46, 52], maxZoom: 16, animate: false })
      }
    }
  }, 90)
}

watch(mapContainer, (canvas) => {
  destroyMap()
  if (canvas) initAnchorMap(canvas)
}, { flush: 'post' })

watch(baseType, updateBasemap)

watch(activeTab, () => {
  renderActiveOverlays()
  if (listPanel.value) listPanel.value.scrollTop = 0
})

onUnmounted(destroyMap)

const props = defineProps<{ enabled: boolean }>()
watch(() => props.enabled ? state.tournamentRegistration : null, async (selection) => {
  showSuccessNotice.value = false
  if (!selection) {
    dialog.value?.close()
    return
  }
  receipt.value = undefined
  activeTab.value = 'stay'
  selectedItemId.value = ''
  roomChoices.value = {}
  addingPlayer.value = false
  Object.assign(form, {
    eventId: selection.eventId,
    groupId: selection.groupId,
    addPackage: false,
  })
  selectedIds.value = players.value[0] && !unavailable(players.value[0]) ? [players.value[0].id] : []
  dialog.value?.showModal()
  await nextTick()
  playerField.value?.focus()
})

function close() {
  state.tournamentRegistration = null
}

const registrationAmount = computed(() => (division.value?.fee ?? 0) * selectedPlayers.value.length)
const selectedPackage = computed(() => form.addPackage && !packageOrdered.value ? packageOrder.value : undefined)
const totalAmount = computed(() => registrationAmount.value + (selectedPackage.value?.amount ?? 0))
const formatAmount = (amount: number) => '¥' + amount.toLocaleString('zh-CN')

async function submitRegistration() {
  if (registrationPending.value || receipt.value || !division.value || !canSubmit.value) return
  const player = selectedPlayers.value.map(p => p.name).join('、')
  const group = division.value
  const addOn = selectedPackage.value
  registrationPending.value = true
  try {
    const id = await registerYouthTournament(form.eventId, group.id, [...selectedIds.value], addOn)
    if (!id) return
    receipt.value = { id, groupName: group.name, player }
    showSuccessNotice.value = true
    activeTab.value = 'stay'
    await nextTick()
    successHeading.value?.focus()
  } finally {
    registrationPending.value = false
  }
}

async function bookSpaPackage() {
  if (packagePending.value || packageOrdered.value) return
  packagePending.value = true
  try {
    await bookTournamentPackage(packageOrder.value)
  } finally {
    packagePending.value = false
  }
}

function viewHotel(entry: HotelEntry) {
  const { checkIn, checkOut } = stay.value
  close()
  openHotelDetail(entry.hotel.id, { checkIn, checkOut, roomId: roomFor(entry).id })
}

function viewFood(entry: FoodEntry) {
  close()
  if (entry.poi.restaurantId) {
    openDetailPage({ kind: 'restaurant', restaurantId: entry.poi.restaurantId })
  } else if (entry.poi.resourceId) {
    openDetailPage({ kind: 'resource', resourceId: entry.poi.resourceId })
  } else if (entry.shop) {
    openPhoto(restaurantDetail(entry.shop))
  } else if (venue.value) {
    openDetailPage({ kind: 'map-point', source: venue.value.id, id: entry.name })
  }
}

function navigateToPoint(name: string, address: string, lat: number, lng: number, distanceLabel: string, tip: string) {
  close()
  openNavigation({
    placeName: name,
    address,
    lng,
    lat,
    distance: `距赛场 ${distanceLabel}`,
    driveMin: '一键路线规划',
    tip,
  })
}

function openArrivalGuide() {
  close()
  state.showArrivalGuideModal = true
}

function showModule(id: 4 | 5 | 6 | 13) {
  close()
  switchModule(id)
}
</script>

<template>
  <dialog
    ref="dialog"
    class="tourney-dialog"
    :class="{ 'tourney-dialog-wide': receipt }"
    aria-labelledby="tourney-heading"
    @cancel.prevent="close"
    @click.self="close"
  >
    <div v-if="state.tournamentRegistration && event">
      <header class="tourney-heading card-pad flex-between">
        <div>
          <h2 id="tourney-heading" ref="successHeading" tabindex="-1">{{ receipt ? '报名成功' : '赛事一键报名' }}</h2>
          <p>{{ event.name }}</p>
        </div>
        <button type="button" class="btn-ghost" @click="close">关闭</button>
      </header>

      <!-- 报名表单 -->
      <form v-if="!receipt" class="card-pad tourney-form" @submit.prevent="submitRegistration">
        <div class="trm-event-strip">
          <span class="trm-event-meta">{{ event.dateText }} · {{ event.venue }}</span>
        </div>
        <PlaceContactInfo v-if="venue" :address="venue.address" :phone="venue.phone" :on-navigate="() => { if (venue) { close(); openNavigation({ placeName: venue.name, address: venue.address, phone: venue.phone, lat: venue.lat, lng: venue.lng, distance: '', driveMin: '', tip: '' }) } }" />

        <div class="grid-2 tourney-fields">
          <label class="dd-field">
            <span class="dd-field-label">可报名赛事</span>
            <select ref="playerField" v-model="form.eventId" class="dd-select">
              <option v-if="!eventChoices.some((item) => item.id === event?.id)" :value="event.id">{{ event.name }}</option>
              <option v-for="item in eventChoices" :key="item.id" :value="item.id">{{ item.name }}</option>
            </select>
          </label>
          <label class="dd-field">
            <span class="dd-field-label">参赛组别</span>
            <select v-model="form.groupId" class="dd-select" :disabled="!divisions.length">
              <option v-if="!divisions.length" value="">暂无可报名组别</option>
              <option v-for="item in divisions" :key="item.id" :value="item.id">{{ item.name }} · ¥{{ item.fee }}</option>
            </select>
          </label>
        </div>
        <fieldset class="registration-roster">
          <legend>选择参赛人</legend>
          <p v-if="ageRule">可报名年龄：{{ ageRule.label }}<small v-if="ageRule.min || Number.isFinite(ageRule.max)">按开赛日（{{ event.dateRange.slice(0, 10) }}）计算周岁</small></p>
          <p v-if="division?.jstrLevel">本组要求 JSTR {{ division.jstrLevel.toFixed(1) }}</p>
          <label v-for="p in players" :key="p.id" :class="{ unavailable: !!unavailable(p) }">
            <input v-model="selectedIds" type="checkbox" :value="p.id" :disabled="!!unavailable(p)" />
            <img v-if="p.avatar" :src="p.avatar" alt="" /><b v-else class="player-initial">{{ p.name.slice(0, 1) }}</b>
            <span><strong>{{ p.name }}</strong> · {{ p.gender }} · {{ playerAge(p.birth, event.dateRange.slice(0, 10)) }}岁 · {{ p.country }}
              <small>JSTR 单打 {{ p.level.toFixed(1) }} / 双打 {{ p.level.toFixed(1) }} · 证件尾号 {{ p.suffix }}</small></span>
            <small v-if="unavailable(p)">{{ unavailable(p) }}</small>
          </label>
          <button type="button" class="btn-ghost" @click="addingPlayer = true">＋ 新增选手</button>
          <p v-if="selectedPlayers.length > remaining">本组仅剩 {{ remaining }} 个名额，请减少参赛人数。</p>
        </fieldset>

        <label class="tourney-addon">
          <input v-model="form.addPackage" type="checkbox" :disabled="packageOrdered" />
          <span class="tourney-addon-body">
            <strong>推荐：{{ spaPackage.title }}</strong>
            <span class="trm-addon-pills">
              <span v-for="inc in spaPackage.includes.slice(0, 3)" :key="inc" class="tag orange">{{ inc }}</span>
              <span v-if="packageOrdered" class="tag green">已下单</span>
            </span>
          </span>
          <strong class="price">¥{{ spaPackage.price.toLocaleString('zh-CN') }}</strong>
        </label>

        <div class="flex-between tourney-actions">
          <span v-if="division">已选 {{ selectedPlayers.length }} 人 · 金额
            <template v-if="selectedPackage">{{ formatAmount(registrationAmount) }} + {{ formatAmount(selectedPackage.amount) }} = </template>
            <strong class="price">{{ formatAmount(totalAmount) }}</strong></span>
          <button type="submit" class="btn-orange" :disabled="registrationPending || !canSubmit">
            一键报名
          </button>
        </div>
      </form>

      <!-- 报名成功：自动锚定赛场 + 周边住/吃/行同步地图 -->
      <div v-else class="card-pad trm-success-body" :inert="showSuccessNotice">
        <!-- 顶部核心状态条 -->
        <div class="trm-anchor-bar">
          <div class="trm-anchor-left">
            <div class="trm-receipt-main">
              <strong>{{ receipt.player }} · {{ receipt.groupName }}</strong>
              <span class="trm-order-code">{{ receipt.id }}</span>
            </div>
            <div class="trm-anchor-tags">
              <span class="tag green">📍 已锚定：{{ venueShortName }}</span>
              <span class="trm-stay-dates">{{ stayDateShort }}</span>
            </div>
          </div>
          <div class="trm-anchor-right">
            <span v-if="packageOrdered" class="tag green" role="status">✔ 已下单三天两晚套餐</span>
            <button v-else type="button" class="btn-orange trm-pkg-btn" :disabled="packagePending" @click="bookSpaPackage">
              {{ packagePending ? '确认中…' : '加购三天两晚套餐 ¥' + spaPackage.price.toLocaleString('zh-CN') }}
            </button>
            <button type="button" class="btn-ghost trm-order-btn" @click="showModule(13)">查看订单</button>
          </div>
        </div>

        <!-- 地图 + 同步推荐工作台 -->
        <div class="trm-map-grid">
          <!-- 左：美化后的赛场锚定地图 -->
          <div
            class="trm-map-shell"
            :class="{ 'portal-map-is-vector': baseType === 'vector' }"
          >
            <div ref="mapContainer" class="trm-map-canvas" aria-label="比赛场馆及周边住宿餐饮交通地图" />

            <!-- 左上角定位提示胶囊 -->
            <div v-if="focusedHud" class="trm-focus-hud" role="status">
              <span class="trm-focus-dot" />
              <span aria-hidden="true">{{ focusedHud.icon }}</span>
              <strong class="trm-focus-name">{{ focusedHud.name }}</strong>
              <span class="trm-focus-meta"><StarText :text="focusedHud.meta" /></span>
              <button type="button" class="trm-focus-reset" @click="resetMapView">重置视野</button>
            </div>

            <MapBasemapSwitch v-model="baseType" />

            <!-- 左下角毛玻璃图例 -->
            <div class="portal-map-legend" aria-label="地图图例">
              <span class="legend-radius-tag">{{ activeTab === 'transit' ? '1.5km' : '3公里' }}</span>
              <span
                v-for="entry in tabLegend"
                :key="entry.label"
                class="legend-item"
                :class="{ 'is-muted': !entry.active }"
              >
                <i class="legend-dot" :style="{ background: entry.color }" />
                <span>{{ entry.label }}</span>
              </span>
            </div>

            <p v-if="basemapUnavailable" class="portal-map-notice" role="status">暂时无法加载地图底图</p>
          </div>

          <!-- 右：住宿 / 餐饮 / 停车与接驳 三栏联动面板 -->
          <div class="trm-right-pane">
            <div class="trm-tabs" role="tablist" aria-label="赛场周边推荐分类">
              <button
                type="button"
                role="tab"
                class="trm-tab"
                :class="{ active: activeTab === 'stay' }"
                :aria-selected="activeTab === 'stay'"
                @click="activeTab = 'stay'"
              >
                🏨 周边住宿 <span class="trm-tab-count">{{ nearbyHotels.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="trm-tab"
                :class="{ active: activeTab === 'food' }"
                :aria-selected="activeTab === 'food'"
                @click="activeTab = 'food'"
              >
                🍜 特色餐饮 <span class="trm-tab-count">{{ nearbyFoods.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="trm-tab"
                :class="{ active: activeTab === 'transit' }"
                :aria-selected="activeTab === 'transit'"
                @click="activeTab = 'transit'"
              >
                🚗 停车接驳 <span class="trm-tab-count">{{ nearbyParking.length + shuttleRoutes.length }}</span>
              </button>
            </div>

            <div ref="listPanel" class="trm-rec-list">
              <!-- Tab 1: 周边住宿（评分优先 + 空房 + 京网推荐） -->
              <template v-if="activeTab === 'stay'">
                <article
                  v-for="(entry, idx) in nearbyHotels"
                  :key="entry.id"
                  :data-rec-id="entry.id"
                  class="trm-rec-card"
                  :class="{ active: selectedItemId === entry.id }"
                  @click="focusMapItem(entry.id)"
                >
                  <div class="trm-card-head">
                    <div class="trm-card-title-wrap">
                      <span v-if="idx === 0" class="trm-top-badge">评分最高</span>
                      <strong class="trm-card-title">{{ entry.hotel.name }}</strong>
                    </div>
                    <span class="tag green">余 {{ entry.totalRemain }} 间</span>
                  </div>

                  <div class="trm-meta-row">
                    <span class="tag gold">京网推荐 <StarText :text="entry.stars" /> {{ entry.hotel.rating.toFixed(1) }}</span>
                    <span class="trm-dist-chip">距赛场 {{ entry.distanceLabel }}</span>
                    <span class="trm-hl-chip">{{ entry.highlightTag }}</span>
                  </div>

                  <p v-if="entry.review" class="trm-quote-line">
                    “{{ entry.review.content }}”
                  </p>

                  <select
                    :value="roomFor(entry).id"
                    class="dd-select trm-room-select"
                    aria-label="选择房型"
                    @click.stop
                    @change="roomChoices[entry.hotel.id] = ($event.target as HTMLSelectElement).value"
                  >
                    <option v-for="room in entry.rooms" :key="room.id" :value="room.id">
                      {{ room.name }} · ¥{{ room.eventPrice }}{{ room.leaseUnit ?? '/晚' }}
                    </option>
                  </select>

                  <div class="trm-card-foot">
                    <span class="trm-price-total">
                      <strong class="price">¥{{ roomFor(entry).eventPrice * stay.nights }}</strong>
                      <span>/{{ stay.nights }}晚</span>
                    </span>
                    <div class="trm-btn-group">
                      <button type="button" class="trm-mini-btn" @click.stop="focusMapItem(entry.id)">定位</button>
                      <button type="button" class="btn-primary trm-cta-btn" @click.stop="viewHotel(entry)">详情与选房</button>
                    </div>
                  </div>
                </article>
              </template>

              <!-- Tab 2: 附近特色美食 -->
              <template v-else-if="activeTab === 'food'">
                <article
                  v-for="entry in nearbyFoods"
                  :key="entry.id"
                  :data-rec-id="entry.id"
                  class="trm-rec-card"
                  :class="{ active: selectedItemId === entry.id }"
                  @click="focusMapItem(entry.id)"
                >
                  <div class="trm-card-head">
                    <strong class="trm-card-title">{{ entry.name }}</strong>
                    <span class="tag orange">{{ entry.tag }}</span>
                  </div>

                  <div class="trm-meta-row">
                    <span class="tag gold">{{ entry.starLevel }}星 · <span class="gold-star">★</span>{{ entry.rating.toFixed(1) }}</span>
                    <span class="trm-dist-chip">距赛场 {{ entry.distanceLabel }}</span>
                    <strong class="trm-food-price">{{ entry.priceText }}</strong>
                  </div>

                  <div class="trm-dish-row">
                    <span v-for="dish in entry.dishes" :key="dish" class="trm-dish-pill">{{ dish }}</span>
                  </div>

                  <div class="trm-card-foot">
                    <span class="trm-addr-short">{{ entry.address }}</span>
                    <div class="trm-btn-group">
                      <button type="button" class="trm-mini-btn" @click.stop="focusMapItem(entry.id)">定位</button>
                      <button type="button" class="trm-mini-btn" @click.stop="viewFood(entry)">查看</button>
                      <button
                        type="button"
                        class="btn-primary trm-cta-btn"
                        @click.stop="navigateToPoint(entry.name, entry.address, entry.lat, entry.lng, entry.distanceLabel, `${entry.tag} · ${entry.priceText}`)"
                      >
                        导航
                      </button>
                    </div>
                  </div>
                </article>
              </template>

              <!-- Tab 3: 周边停车场 + 高铁接驳方案 -->
              <template v-else>
                <div class="trm-group-label">🅿️ 周边停车场与充电桩</div>
                <article
                  v-for="entry in nearbyParking"
                  :key="entry.id"
                  :data-rec-id="entry.id"
                  class="trm-rec-card compact"
                  :class="{ active: selectedItemId === entry.id }"
                  @click="focusMapItem(entry.id)"
                >
                  <div class="trm-card-head">
                    <strong class="trm-card-title">{{ entry.lot.isCharger ? '⚡' : '🅿️' }} {{ entry.lot.name }}</strong>
                    <span class="tag" :class="entry.lot.isCharger ? 'blue' : 'green'">
                      {{ entry.lot.isCharger ? '闲' : '剩' }} {{ entry.lot.remain }}/{{ entry.lot.total }} {{ entry.lot.isCharger ? '桩' : '位' }}
                    </span>
                  </div>
                  <div class="trm-meta-row">
                    <span class="trm-dist-chip">距赛场 {{ entry.distanceLabel }}</span>
                    <span class="trm-hl-chip">{{ entry.lot.note }}</span>
                  </div>
                  <div class="trm-card-foot">
                    <span class="trm-addr-short">{{ entry.lot.address }}</span>
                    <div class="trm-btn-group">
                      <button type="button" class="trm-mini-btn" @click.stop="focusMapItem(entry.id)">定位</button>

                      <button
                        type="button"
                        class="btn-primary trm-cta-btn"
                        @click.stop="navigateToPoint(entry.lot.name, entry.lot.address, entry.lot.lat, entry.lot.lng, entry.distanceLabel, entry.lot.note)"
                      >
                        导航
                      </button>
                    </div>
                  </div>
                </article>

                <div class="trm-group-label">🚄 高铁接驳方案（京山南站直达）</div>
                <article
                  v-for="s in shuttleRoutes"
                  :key="s.id"
                  :data-rec-id="s.id"
                  class="trm-rec-card compact is-shuttle"
                  :class="{ active: selectedItemId === s.id }"
                  @click="focusMapItem(s.id)"
                >
                  <div class="trm-card-head">
                    <strong class="trm-card-title">🚌 {{ s.name }}</strong>
                    <span class="tag orange">{{ s.badge }}</span>
                  </div>
                  <div class="trm-shuttle-route">{{ s.route }}</div>
                  <div class="trm-card-foot">
                    <span class="trm-hl-chip">🕒 {{ s.schedule }}</span>
                    <div class="trm-btn-group">
                      <button type="button" class="trm-mini-btn" @click.stop="focusMapItem(s.id)">定位</button>
                      <button
                        type="button"
                        class="btn-primary trm-cta-btn"
                        @click.stop="navigateToPoint(s.stopName, s.address, s.lat, s.lng, formatDistanceMeters(s.distance), `${s.name} · ${s.schedule}`)"
                      >
                        候车点导航
                      </button>
                    </div>
                  </div>
                </article>
              </template>
            </div>
          </div>
        </div>

        <!-- 底部快捷入口 -->
        <div class="trm-footer-bar">
          <div class="trm-btn-group">
            <button type="button" class="btn-ghost trm-foot-btn" @click="showModule(5)">全部住宿</button>
            <button type="button" class="btn-ghost trm-foot-btn" @click="showModule(4)">全部美食</button>
            <button type="button" class="btn-ghost trm-foot-btn" @click="showModule(6)">全部出行</button>
          </div>
          <button type="button" class="btn-ghost trm-foot-btn" @click="openArrivalGuide">🚦 抵京出行指引卡</button>
        </div>
      </div>
      <div
        v-if="receipt && showSuccessNotice"
        class="trm-success-notice"
        role="status"
        @animationend.self="showSuccessNotice = false"
        @animationcancel.self="showSuccessNotice = false"
      >
        <div class="trm-success-message">
          <span class="trm-success-check" aria-hidden="true">✓</span>
          <strong>报名成功</strong>
          <span>{{ receipt.player }} · {{ receipt.groupName }}</span>
        </div>
      </div>
    </div>
  </dialog>
  <PlayerWizard v-if="addingPlayer && state.tournamentRegistration" :account="currentAccount.id" @cancel="addingPlayer = false" @saved="useNewPlayer" />
</template>

<style scoped>
.registration-roster { border: 1px solid var(--line); border-radius: 10px; padding: 16px clamp(12px, 3vw, 22px) 20px; min-width: 0; }
.registration-roster legend { font-weight: 700; padding: 0 4px; }
.registration-roster label { display: flex; align-items: center; gap: 12px; padding: 14px; min-height: 76px; border-radius: 10px; margin-bottom: 12px; background: #f6f9f7; cursor: pointer; }
.registration-roster label:has(:checked) { background: #e4f4eb; }
.registration-roster img,.player-initial { width: 44px; height: 44px; flex-shrink: 0; border-radius: 50%; }
.player-initial { display: grid; place-items: center; color: white; background: #237b5e; }
.registration-roster small { display: block; color: var(--ink-2); }
.registration-roster .unavailable { opacity: .72; cursor: default; }

.tourney-dialog {
  position: fixed;
  inset: 0;
  width: min(700px, calc(100vw - 32px));
  max-width: none;
  max-height: calc(100vh - 28px);
  margin: auto;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--ink);
  overflow: auto;
}
.tourney-dialog-wide { width: min(1140px, calc(100vw - 28px)); }
.tourney-dialog::backdrop { background: rgb(15 38 31 / 48%); }

.tourney-heading {
  background: linear-gradient(135deg, #092d22, #0d684a);
  color: white;
  padding: 16px 20px;
}
.tourney-heading h2 { color: white; font-size: 19px; margin: 0; }
.tourney-heading p { margin: 3px 0 0; font-size: 13.5px; opacity: 0.92; }

.tourney-form { display: grid; gap: 14px; }
.trm-event-strip {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 12px;
  background: #f3faf6;
  border: 1px solid #d5e8df;
}
.trm-event-meta { font-size: 13px; font-weight: 700; color: var(--ink-2); }
.tourney-fields { gap: 12px; }
.tourney-addon {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #f7c7a8;
  background: #fff8f3;
  cursor: pointer;
}
.tourney-addon-body { display: grid; gap: 6px; }
.trm-addon-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.tourney-actions { flex-wrap: wrap; }
.tourney-actions > button:last-child { margin-left: auto; }
.tourney-dialog button:disabled { cursor: not-allowed; opacity: 0.55; }

/* 报名成功工作台 */
.trm-success-notice {
  position: absolute;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  background: rgb(12 36 29 / 42%);
  pointer-events: none;
  animation: registration-notice 2s ease-out forwards;
}
.trm-success-message {
  display: grid;
  justify-items: center;
  gap: 8px;
  min-width: min(260px, 90%);
  max-width: 90%;
  padding: 24px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 40px rgb(8 41 29 / 20%);
  color: var(--ink-2);
  text-align: center;
}
.trm-success-message strong { color: var(--primary-dark); font-size: 26px; }
.trm-success-check {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 32px;
}
@keyframes registration-notice {
  0%, 75% { opacity: 1; }
  100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .trm-success-notice { animation-timing-function: step-end; }
}
.trm-success-body { display: grid; gap: 12px; padding: 16px 20px; }

.trm-anchor-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 14px;
  background: #f2faf6;
  border: 1px solid #cfe5da;
}
.trm-anchor-left { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.trm-receipt-main { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.trm-receipt-main strong { font-size: 15px; color: var(--ink); }
.trm-order-code {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-3);
  padding: 2px 7px;
  background: #fff;
  border: 1px solid var(--line);
}
.trm-anchor-tags { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.trm-stay-dates { font-size: 13px; font-weight: 700; color: var(--ink-2); }
.trm-anchor-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }
.trm-pkg-btn, .trm-order-btn { height: 34px; padding: 0 12px; font-size: 13px; }

/* 左地图 + 右列表 */
.trm-map-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
}
.trm-map-shell {
  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 20 / 21;
  align-self: start;
  background: #e7f1ec;
  border: 1px solid var(--line);
  overflow: hidden;
}
.trm-map-canvas { width: 100%; height: 100%; }

/* 地图左上角定位提示胶囊 */
.trm-focus-hud {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 420;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: calc(100% - 178px);
  padding: 6px 10px 6px 11px;
  border-radius: 10px;
  border: 1px solid rgba(11, 115, 82, 0.28);
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(10, 42, 32, 0.16);
  font-size: 12px;
}
.trm-focus-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
  flex-shrink: 0;
}
.trm-focus-name {
  color: var(--ink);
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.trm-focus-meta {
  color: var(--primary-dark);
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}
.trm-focus-reset {
  border: 1px solid var(--line-strong);
  background: #f4faf7;
  color: var(--primary-dark);
  font-size: 11.5px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 6px;
  white-space: nowrap;
  flex-shrink: 0;
}
.trm-focus-reset:hover { background: var(--primary); border-color: var(--primary); color: #fff; }
.portal-map-legend .legend-item.is-muted { opacity: 0.45; }

/* 右侧三栏面板 */
.trm-right-pane {
  display: flex;
  flex-direction: column;
  height: 468px;
  border: 1px solid var(--line);
  background: #fff;
  overflow: hidden;
}
.trm-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid var(--line);
  background: #f6faf8;
  flex-shrink: 0;
}
.trm-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 42px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--ink-2);
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
}
.trm-tab.active {
  color: var(--primary-dark);
  background: #fff;
  border-bottom-color: var(--primary);
}
.trm-tab-count {
  font-size: 11.5px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  background: #e4f1eb;
  color: var(--primary-dark);
}
.trm-tab.active .trm-tab-count { background: var(--primary); color: #fff; }

.trm-rec-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px;
  display: grid;
  align-content: start;
  gap: 9px;
}

.trm-group-label {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--primary-dark);
  padding: 4px 2px 0;
}

.trm-rec-card {
  display: grid;
  gap: 7px;
  padding: 11px 12px;
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}
.trm-rec-card:hover { border-color: #8bc6af; }
.trm-rec-card.active {
  border-color: var(--primary);
  background: #f2faf6;
  box-shadow: 0 4px 12px rgba(11, 115, 82, 0.1);
}
.trm-rec-card.compact { gap: 6px; padding: 10px 12px; }
.trm-rec-card.is-shuttle { background: #f8fcfa; }
.trm-rec-card.is-shuttle.active { background: #eef8f3; }

.trm-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.trm-card-title-wrap { display: flex; align-items: center; gap: 6px; min-width: 0; }
.trm-top-badge {
  font-size: 11px;
  font-weight: 800;
  padding: 1px 6px;
  background: var(--accent);
  color: #fff;
  flex-shrink: 0;
}
.trm-card-title {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--primary-dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trm-meta-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-size: 12.5px;
}
.trm-dist-chip { color: var(--ink-2); font-weight: 700; }
.trm-hl-chip { color: var(--primary-dark); font-weight: 700; font-size: 12.5px; }
.trm-food-price { color: var(--accent); font-size: 13px; margin-left: auto; }

.trm-quote-line {
  margin: 0;
  padding: 4px 8px;
  border-left: 3px solid #bce0d0;
  background: #fafdfc;
  font-size: 12.5px;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.trm-room-select { height: 34px; font-size: 13px; padding: 0 8px; }

.trm-dish-row { display: flex; gap: 6px; flex-wrap: wrap; }
.trm-dish-pill {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
  padding: 2px 7px;
  background: #f5f7f6;
  border: 1px solid var(--line);
}
.trm-shuttle-route { font-size: 13px; font-weight: 800; color: var(--ink); }

.trm-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 4px;
  border-top: 1px dashed var(--line);
}
.trm-price-total { display: inline-flex; align-items: baseline; gap: 3px; font-size: 12.5px; color: var(--ink-3); }
.trm-addr-short {
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.trm-btn-group { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.trm-mini-btn {
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--line-strong);
  background: #fff;
  color: var(--primary-dark);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.trm-mini-btn:hover { background: #edf7f2; border-color: var(--primary); }
.trm-mini-btn.is-done { background: #e8f5ee; color: var(--primary); border-color: #a9d6c2; }
.trm-cta-btn { height: 30px; padding: 0 11px; font-size: 12.5px; }

.trm-footer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.trm-foot-btn { height: 34px; padding: 0 12px; font-size: 13px; }

@media (max-width: 860px) {
  .tourney-fields, .trm-map-grid { grid-template-columns: minmax(0, 1fr); }
  .trm-right-pane { height: 420px; }
}
</style>
