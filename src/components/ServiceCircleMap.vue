<script setup lang="ts">
import type { TourSpot } from '../mock/tourData'
import L from 'leaflet'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { usePortalStore } from '../store/usePortalStore'
import {
  formatDistanceMeters,
  getRankedVenuePois,
  haversineMeters,
  radiusOptionToMeters,
  type MapPoiCategory,
  nearbyPoiKey,
  nearbyPoiSummary,
  type NearbyPoi,
} from '../mock/venuePois'
import { INITIAL_COURTS } from '../mock/data'
import { HOTEL_PROFILES } from '../mock/details'
import type { CourtVenue, HotelProfile, HotelRoom, RadiusOption } from '../types/portal'
import MapBasemapSwitch from './MapBasemapSwitch.vue'
import {
  addMapBadgeLabel,
  addPortalMapMarker, centerPortalMarker,
  bindPortalMapPopup,
  createPortalMap,
  JINGSHAN_MAP_CENTER,
  MAP_ICONS,
  mapNavigationActions,
  setPortalMapTiles,
  type MapBasemap,
  type MapPinTone,
} from './portalMap'

const { state, openVenueDetail, openHotelDetail, openCinemaDetail, navigateToParkingLot, openDetailPage } = usePortalStore()

export interface AmenityMapPoint {
  key: '卫生间' | '医疗点' | '充电桩' | 'ATM' | '母婴室'
  name: string
  lat: number
  lng: number
  dist: string
  info: string
  photo?: string
  address?: string
}

export interface TrafficRoad {
  road: string
  status: '临时封闭' | '限行禁停' | '持证通行'
  timeWindow: string
  detourTip: string
  simulated?: boolean
  // 高德 GCJ-02 道路中心线（纬度、经度）。
  path?: [number, number][]
}

const roadStyles = {
  临时封闭: { color: '#d43138', dashArray: undefined, border: 'solid' },
  限行禁停: { color: '#cc6300', dashArray: '10 7', border: 'dashed' },
  持证通行: { color: '#6551a6', dashArray: '2 7', border: 'dotted' },
} as const

interface FocusedHudInfo {
  icon: string
  name: string
  meta: string
  kind: 'poi' | 'facility' | 'amenity'
}

const props = withDefaults(defineProps<{
  mode: 'courts' | 'traffic' | 'amenities'
  radius?: RadiusOption
  selectedPlace?: Pick<CourtVenue, 'id' | 'name' | 'lat' | 'lng' | 'address'> & { photo?: string }
  placeLabel?: string
  placeIcon?: string
  selectedSpot?: TourSpot
  hotelListings?: { hotel: HotelProfile; room: HotelRoom; location: string }[]
  selectedHotel?: HotelProfile | null
  selectedVenue?: CourtVenue | null
  courtDate?: string
  venues?: CourtVenue[]
  poiCategory?: MapPoiCategory
  nearbyPois?: NearbyPoi[]
  selectedPoiName?: string
  showNearbyRing?: boolean
  customAmenities?: AmenityMapPoint[]
  parkingLocations?: { id: string; name: string; address: string; lat: number; lng: number; remain: number; total: number; note?: string; isCharger?: boolean }[]
  selectedLocationId?: string
  trafficRoads?: TrafficRoad[]
}>(), {
  showNearbyRing: true,
})

const emit = defineEmits<{
  (e: 'amenity-detail', name: string): void
  (e: 'select-hotel', id: string): void
  (e: 'hotel-detail', id: string, room: string): void
  (e: 'select-venue', venueId: string): void
  (e: 'book-venue', venueId: string): void
  (e: 'select-poi', poiName: string | undefined): void
  (e: 'select-location', locationId: string): void
}>()

const mappedTrafficRoads = computed(() => (props.trafficRoads ?? []).filter(
  (road): road is TrafficRoad & { path: [number, number][] } => (road.path?.length ?? 0) >= 2,
))

const mapEl = ref<HTMLDivElement | null>(null)
const baseType = ref<MapBasemap>('vector')
const focusedHud = ref<FocusedHudInfo | null>(null)

let map: L.Map | null = null
let tileLayers: L.LayerGroup | undefined
let overlayGroup: L.LayerGroup | null = null
let focusGroup: L.LayerGroup | null = null
const locationMarkers = new Map<string, { marker: L.Marker; lat: number; lng: number; icon: string; name: string; meta: string }>()
const poiMarkers = new Map<string, { marker: L.Marker; poi: NearbyPoi }>()
const internationalCourtPhoto = INITIAL_COURTS.find((venue) => venue.id === 'venue-international')?.photo
const hotelPhotos = new Map(HOTEL_PROFILES.map((hotel) => [hotel.id, hotel.photo]))

const basemapUnavailable = ref(false)
const venueMarkers = new Map<string, L.Marker>()
let venueToReopen: string | undefined
let activeFocusedMarker: L.Marker | null = null

const amenityIcons: Record<AmenityMapPoint['key'], string> = {
  '卫生间': MAP_ICONS.restroom,
  '医疗点': MAP_ICONS.medical,
  '充电桩': MAP_ICONS.charger,
  ATM: MAP_ICONS.atm,
  '母婴室': MAP_ICONS.nursery,
}

const categoryToneMap: Record<Exclude<MapPoiCategory, '全部'>, MapPinTone> = {
  球场: 'court', 网球服务: 'court', 商户: 'amenity', 便民: 'amenity',
  停车场: 'parking',
  美食: 'food',
  住宿: 'hotel',
  景区: 'scenic',
  娱乐: 'entertainment',
  亲子: 'family',
}

const courtLegend = [
  { icon: MAP_ICONS.equipment, label: '网球服务', color: '#0b7352' },
  { icon: MAP_ICONS.shop, label: '商户', color: '#0f766e' },
  { icon: MAP_ICONS.serviceDesk, label: '便民', color: '#0f766e' },
  { icon: MAP_ICONS.parking, label: '停车场', color: '#2563eb' },
  { icon: MAP_ICONS.court, label: '球场', color: '#0b7352' },
  { icon: MAP_ICONS.coffee, label: '咖啡社交', color: '#b45309' },
  { icon: MAP_ICONS.food, label: '美食', color: '#e85525' },
  { icon: MAP_ICONS.hotel, label: '住宿', color: '#2563eb' },
  { icon: MAP_ICONS.scenic, label: '景区', color: '#15803d' },
  { icon: MAP_ICONS.entertainment, label: '娱乐', color: '#7c3aed' },
  { icon: MAP_ICONS.family, label: '亲子', color: '#d97706' },
]

const amenityLegend = [
  { icon: MAP_ICONS.court, label: '球场', color: '#0b7352' },
  ...Object.entries(amenityIcons).map(([label, icon]) => ({
    label,
    icon,
    color: label === '充电桩' ? '#0891b2' : '#0f766e',
  })),
]

const VENUE_FACILITY_COORDS: Record<string, { parking: [number, number]; charger: [number, number] }> = {
  'venue-international': { parking: [31.0244, 113.1185], charger: [31.0212, 113.1242] },
  'venue-training-base': { parking: [31.0268, 113.1252], charger: [31.0216, 113.1228] },
  'venue-wenfeng': { parking: [31.0172, 113.1098], charger: [31.0214, 113.1136] },
  'venue-senior': { parking: [31.0234, 113.1094], charger: [31.0188, 113.1132] },
  'venue-yongxing': { parking: [31.0088, 113.1592], charger: [31.0138, 113.1636] },
}

const origin = computed(() => props.selectedHotel ?? props.selectedSpot ?? props.selectedVenue ?? props.selectedPlace)
const activeCenter = computed<[number, number]>(() =>
  origin.value ? [origin.value.lat, origin.value.lng] : JINGSHAN_MAP_CENTER,
)

const radiusMeters = computed(() => radiusOptionToMeters(props.radius))
const poiCategory = computed<MapPoiCategory>(() => props.poiCategory ?? '全部')
const nearbyVisible = computed(() => props.showNearbyRing !== false)

const activePois = computed<NearbyPoi[]>(() => {
  if (!origin.value || !nearbyVisible.value) return []
  return props.nearbyPois ?? getRankedVenuePois(origin.value, props.radius ?? '1公里', poiCategory.value)
})

const visibleCourtLegend = computed(() => {
  const icons = new Set<string>([props.selectedHotel ? MAP_ICONS.hotel : props.selectedSpot ? MAP_ICONS.scenic : MAP_ICONS.court, ...activePois.value.map((poi) => poi.badgeIcon)])
  return courtLegend.filter((entry) => icons.has(entry.icon))
})

function clearFocusHighlight(notify = false) {
  focusGroup?.clearLayers()
  if (activeFocusedMarker) {
    activeFocusedMarker.getElement()?.classList.remove('is-focused')
    activeFocusedMarker = null
  }
  focusedHud.value = null
  if (notify) emit('select-poi', undefined)
}

function formatTravelTag(meters: number): string {
  const distText = formatDistanceMeters(meters)
  if (meters <= 750) {
    return `${distText} · 步行${Math.max(2, Math.round(meters / 75))}分`
  }
  return `${distText} · 驾车${Math.max(2, Math.round(meters / 450))}分`
}

function drawFocusConnector(targetLat: number, targetLng: number, distanceLabel: string) {
  if (!focusGroup || !origin.value) return
  const from: L.LatLngTuple = [origin.value.lat, origin.value.lng]
  const to: L.LatLngTuple = [targetLat, targetLng]

  L.polyline([from, to], {
    color: '#0b7352',
    weight: 7,
    opacity: 0.16,
    lineCap: 'round',
    interactive: false,
  }).addTo(focusGroup)

  L.polyline([from, to], {
    color: '#0b7352',
    weight: 2.8,
    dashArray: '7 7',
    opacity: 0.92,
    lineCap: 'round',
    interactive: false,
  }).addTo(focusGroup)

  const mid: L.LatLngTuple = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  addMapBadgeLabel(focusGroup, mid, distanceLabel, 'distance')
}

function resetViewToServiceCircle() {
  clearFocusHighlight(true)
  map?.closePopup()
  if (!map) return
  if (props.mode === 'courts' && origin.value) {
    const bounds = L.latLng(activeCenter.value).toBounds(radiusMeters.value * 2)
    map.fitBounds(bounds, { padding: [54, 42], maxZoom: 16, animate: true, duration: 0.4 })
  }
}

function registerLocation(
  id: string,
  marker: L.Marker,
  meta: { lat: number; lng: number; icon: string; name: string; meta: string },
) {
  locationMarkers.set(id, { marker, ...meta })
  marker.on('popupopen', () => {
    emit('select-location', id)
    if (props.mode === 'amenities') {
      highlightLocationEntry(id, false)
    }
  })
}

function highlightLocationEntry(id: string, shouldFrame: boolean) {
  const entry = locationMarkers.get(id)
  if (!entry) return
  clearFocusHighlight(false)
  activeFocusedMarker = entry.marker
  entry.marker.getElement()?.classList.add('is-focused')
  entry.marker.setZIndexOffset(2200)
  if (props.selectedVenue && props.mode === 'amenities') {
    const meters = haversineMeters(props.selectedVenue.lat, props.selectedVenue.lng, entry.lat, entry.lng)
    drawFocusConnector(entry.lat, entry.lng, formatTravelTag(meters))
  }
  focusedHud.value = {
    icon: entry.icon,
    name: entry.name,
    meta: entry.meta,
    kind: 'amenity',
  }
  if (shouldFrame) {
    centerPortalMarker(entry.marker)
  }
  if (!entry.marker.isPopupOpen()) entry.marker.openPopup()
}

function openSelectedLocation() {
  const id = props.selectedLocationId
  if (!id) return
  highlightLocationEntry(id, true)
}

function fitCourtViewAt(center: L.LatLngExpression) {
  if (!map) return
  map.stop()
  if (nearbyVisible.value) {
    const bounds = L.latLng(center).toBounds(radiusMeters.value * 2)
    map.fitBounds(bounds, { padding: [54, 42], maxZoom: 16, animate: false })
  } else {
    map.setView(center, 15, { animate: false })
  }
}

function openVenueLocation(id: string) {
  clearFocusHighlight(true)
  if (id !== props.selectedVenue?.id) {
    venueToReopen = id
    emit('select-venue', id)
    return
  }
  const marker = venueMarkers.get(id)
  if (marker) {
    if (props.mode === 'courts') fitCourtViewAt(marker.getLatLng())
    centerPortalMarker(marker)
    marker.openPopup()
  }
}

function focusPoiOnMap(name: string, shouldFrame = true) {
  const entry = poiMarkers.get(name)
  if (!entry) return
  clearFocusHighlight(false)
  const { marker, poi } = entry
  activeFocusedMarker = marker
  marker.getElement()?.classList.add('is-focused')
  marker.setZIndexOffset(2200)
  drawFocusConnector(poi.lat, poi.lng, formatTravelTag(poi.distanceMeters))
  focusedHud.value = {
    icon: poi.badgeIcon,
    name: poi.name,
    meta: `${nearbyPoiSummary(poi)} · ${poi.distanceText}`,
    kind: 'poi',
  }
  if (shouldFrame) centerPortalMarker(marker)
  if (!marker.isPopupOpen()) {
    marker.openPopup()
  }
}

function openPoiLocation(name: string) {
  focusPoiOnMap(name, true)
}

function focusVenueFacility(kind: 'parking' | 'charger') {
  const venue = props.selectedVenue
  if (!venue || !focusGroup || !map) return
  clearFocusHighlight(true)

  const coords = VENUE_FACILITY_COORDS[venue.id] ?? {
    parking: [venue.lat + 0.0022, venue.lng - 0.0025] as [number, number],
    charger: [venue.lat - 0.0018, venue.lng + 0.0028] as [number, number],
  }
  const isCharger = kind === 'charger'
  const name = isCharger ? venue.chargerName : venue.parkingName
  const facilityName = (value: string) => value.replace('免费', '').replace(/超充桩$/, '超充站')
  const lot = state.parkingLots.find(item => Boolean(item.isCharger) === isCharger &&
    (facilityName(item.name) === facilityName(name) || item.id.toUpperCase() + '车位' === name))
  const [lat, lng] = lot ? [lot.lat, lot.lng] : coords[kind]
  const title = name.replace(/车位$/, '停车场')
  const remainText = isCharger ? `空闲 ${lot?.remain ?? venue.chargerRemain} 桩` : `空余 ${lot?.remain ?? venue.parkingRemain} 车位`
  const meters = haversineMeters(venue.lat, venue.lng, lat, lng)
  const travelTag = formatTravelTag(meters)

  drawFocusConnector(lat, lng, travelTag)

  const facilityMarker = addPortalMapMarker(focusGroup, [lat, lng], {
    title,
    icon: isCharger ? MAP_ICONS.charger : MAP_ICONS.parking,
    tone: isCharger ? 'charger' : 'parking',
    label: remainText,
    pulse: true,
    description: lot?.address || `${venue.name}配套 · ${venue.address}`,
    highlight: `${remainText} · 距球场 ${formatDistanceMeters(meters)}`,
    actions: [
      ...mapNavigationActions(title, lat, lng),
    ],
  }, 2400)

  activeFocusedMarker = facilityMarker
  facilityMarker.getElement()?.classList.add('is-focused')
  focusedHud.value = {
    icon: isCharger ? MAP_ICONS.charger : MAP_ICONS.parking,
    name: title,
    meta: `${remainText} · ${formatDistanceMeters(meters)}`,
    kind: 'facility',
  }

  centerPortalMarker(facilityMarker)
  facilityMarker.openPopup()
}

function formatVenueTierSummary(venue: CourtVenue): string {
  const dayPrices = venue.courts.map((c) => c.dayPrice)
  const nightPrices = venue.courts.map((c) => c.nightPrice)
  const minDay = Math.min(...dayPrices)
  const minNight = Math.min(...nightPrices)
  const dayText = minDay === 0 ? '日场免费' : `日场¥${minDay}起`
  const nightText = minNight === 0 ? '夜场免费' : `夜场¥${minNight}起`
  return `${dayText} · ${nightText}`
}

function renderTraffic(layers: L.LayerGroup) {
  const fitPoints: L.LatLngTuple[] = []

  for (const road of mappedTrafficRoads.value) {
    const { color, dashArray } = roadStyles[road.status]
    L.polyline(road.path, { color: '#fff', weight: 8, opacity: 0.9, interactive: false }).addTo(layers)
    L.polyline(road.path, { color, dashArray, weight: 5, opacity: 1, interactive: false }).addTo(layers)
    const hitArea = L.polyline(road.path, {
      weight: 16, opacity: 0,
      attribution: road.simulated ? '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · OpenMapTiles' : undefined,
    }).addTo(layers)
    if (!road.simulated) hitArea.bindTooltip(road.road)
    bindPortalMapPopup(hitArea, {
      title: road.road, icon: MAP_ICONS.restriction, tone: 'alert',
      highlight: road.status, description: road.timeWindow + ' · ' + road.detourTip,
    })
    fitPoints.push(...road.path)
  }

  for (const location of props.parkingLocations ?? []) {
    const { id, name, address, lat, lng, remain, total, isCharger } = location
    const availability = isCharger ? `闲${remain}/${total} 桩` : `剩${remain}/${total} 位`
    const pinPos: L.LatLngTuple = [lat, lng]
    fitPoints.push(pinPos)
    const marker = addPortalMapMarker(layers, pinPos, {
      title: name,
      icon: isCharger ? MAP_ICONS.charger : MAP_ICONS.parking,
      tone: isCharger ? 'charger' : 'parking',
      label: `${remain} ${isCharger ? '桩' : '位'}`,
      description: [address, location.note].filter(Boolean).join('\n'),
      highlight: availability,
      actions: [
        { label: '导航', run: () => navigateToParkingLot(id) },
        { label: '详情', secondary: true, run: () => openDetailPage({ kind: 'map-point', source: 'parking', id }) },
      ],
    }, 400)
    registerLocation(id, marker, {
      lat: pinPos[0],
      lng: pinPos[1],
      icon: isCharger ? MAP_ICONS.charger : MAP_ICONS.parking,
      name,
      meta: availability,
    })
  }

  if (map && fitPoints.length > 0) {
    map.fitBounds(L.latLngBounds(fitPoints), { padding: [54, 68], maxZoom: 15, animate: false })
  }
  openSelectedLocation()
}

const hotelMarkers = new Map<string, L.Marker>()

function openHotelLocation(id: string) {
  const marker = hotelMarkers.get(id)
  if (!marker) return
  clearFocusHighlight(true)
  fitCourtViewAt(marker.getLatLng())
  centerPortalMarker(marker)
  marker.openPopup()
}

function renderHotels(layers: L.LayerGroup) {
  for (const { hotel, room, location } of props.hotelListings ?? []) {
    const active = hotel.id === props.selectedHotel?.id
    if (!active && poiCategory.value !== '全部' && (poiCategory.value !== '住宿' ||
      !activePois.value.some(poi => poi.name === hotel.name))) continue
    const marker = addPortalMapMarker(layers, [hotel.lat, hotel.lng], {
      title: hotel.name, icon: MAP_ICONS.hotel, tone: 'hotel', photo: hotel.photo,
      label: active ? hotel.name : `¥${room.eventPrice}起`,
      description: `★ ${hotel.rating.toFixed(1)} · ${location}`,
      highlight: `余 ${hotel.rooms.reduce((sum, item) => sum + item.remaining, 0)} 间 · ¥${room.eventPrice}${room.leaseUnit ?? '/晚'}起`,
      actions: [
        { label: '立即预订', run: () => emit('hotel-detail', hotel.id, room.id) },
        ...mapNavigationActions(hotel.name, hotel.lat, hotel.lng),
      ],
    }, active ? 750 : 300)
    marker.getElement()?.classList.toggle('is-context', active)
    marker.on('click', () => emit('select-hotel', hotel.id))
    hotelMarkers.set(hotel.id, marker)
  }
}

function renderVenues(layers: L.LayerGroup) {
  const selected = props.selectedVenue
  const venues = props.venues ?? []
  const available = selected && !venues.some((venue) => venue.id === selected.id) ? [...venues, selected] : venues
  for (const venue of available) {
    const { id, name, minPrice, lat, lng, address, openHours, photo } = venue
    const shortName = name
    const active = id === selected?.id
    const marker = addPortalMapMarker(layers, [lat, lng], {
      title: shortName,
      icon: MAP_ICONS.court,
      tone: 'court',

      label: active ? shortName : (minPrice > 0 ? `¥${minPrice}起` : '免费'),
      photo,
      description: `${openHours} · ${venue.courts.length}片场地`,
      highlight: formatVenueTierSummary(venue),
      actions: [
        { label: '立即预订', run: () => emit('book-venue', id) },
        ...mapNavigationActions(shortName, lat, lng),
      ],
    }, active ? 750 : 220)
    marker.getElement()?.classList.toggle('is-context', active)
    marker.on('click', () => {
      if (props.mode === 'courts' && active) openVenueLocation(id)
    })
    marker.on('popupopen', () => {
      if (id === props.selectedVenue?.id) return
      venueToReopen = id
      emit('select-venue', id)
    })
    venueMarkers.set(id, marker)
  }
  if (!selected) {
    addPortalMapMarker(layers, JINGSHAN_MAP_CENTER, {
      title: '京山国际网球中心',
      icon: MAP_ICONS.court,
      tone: 'court',
      label: '¥68起',
      photo: internationalCourtPhoto,
      actions: [
        { label: '查看场馆详情', run: () => openVenueDetail('venue-international') },
        ...mapNavigationActions('京山国际网球中心', ...JINGSHAN_MAP_CENTER),
      ],
    })
  }
}

function renderAmenities(layers: L.LayerGroup) {
  const list: AmenityMapPoint[] = props.customAmenities ?? [
    { key: '卫生间', name: '星级公厕/母婴室', lat: 31.0245, lng: 113.1225, dist: '120m', info: '24h开放 · 无障碍与恒温母婴间' },
    { key: '医疗点', name: '医疗保障/急救AED', lat: 31.0188, lng: 113.1245, dist: '280m', info: '配备AED、救护车及运动康复绿通' },
    { key: '充电桩', name: '温泉新区超充站', lat: 31.0218, lng: 113.1262, dist: '200m', info: '120kW快充 · 订场联动预约' },
    { key: 'ATM', name: '24h ATM自助点', lat: 31.0248, lng: 113.1142, dist: '350m', info: '文峰花园酒店旁 · 支持外卡' },
  ]
  for (const item of list) {
    const { name, key, lat, lng, dist, info, address, photo } = item
    const description = address ? `${info} · ${address}` : info
    const marker = addPortalMapMarker(layers, [lat, lng], {
      title: name,
      icon: amenityIcons[key],
      tone: key === '充电桩' ? 'charger' : 'amenity',
      label: `${key} · ${dist}`,
      photo,
      description,
      highlight: `距球场 ${dist}`,
      actions: [
        { label: '查看设施详情', run: () => emit('amenity-detail', name) },
        ...mapNavigationActions(name, lat, lng),
      ],
    }, 600)
    registerLocation(name, marker, {
      lat,
      lng,
      icon: amenityIcons[key],
      name,
      meta: `${key} · 距球场 ${dist}`,
    })
  }
  openSelectedLocation()
}

function openPoiDetail(poi: NearbyPoi) {
  if ('parkingId' in poi) return openDetailPage({ kind: 'map-point', source: 'parking', id: poi.parkingId })
  if (poi.resourceId) return openDetailPage({ kind: 'resource', resourceId: poi.resourceId })
  if (poi.registeredVenueId) return openDetailPage({ kind: 'registeredVenue', venueId: poi.registeredVenueId })
  if (poi.restaurantId) return openDetailPage({ kind: 'restaurant', restaurantId: poi.restaurantId })
  if (poi.hotelId && hotelPhotos.has(poi.hotelId)) return openHotelDetail(poi.hotelId)
  if (poi.isCinema) return openCinemaDetail()
  openDetailPage({ kind: 'map-point', source: 'nearby', id: poi.name })
}

const POI_NAME_ZOOM = 16

function updatePoiLabels() {
  if (!map) return
  const compact = map.getZoom() < POI_NAME_ZOOM && (poiCategory.value === '全部' || radiusMeters.value >= 3000)
  for (const { marker } of poiMarkers.values()) {
    marker.getElement()?.querySelector('.portal-map-pin')?.classList.toggle('is-compact', compact)
  }
}

function renderCourtPois(layers: L.LayerGroup) {
  if (!nearbyVisible.value) return
  for (const poi of activePois.value) {
    if (props.hotelListings?.some(({ hotel }) => hotel.name === poi.name)) continue
    if ('registeredVenueId' in poi && poi.registeredVenueId && props.venues?.some(v => v.name === poi.name && v.lat === poi.lat && v.lng === poi.lng)) continue
    const key = nearbyPoiKey(poi)
    const isRegisteredVenue = 'registeredVenueId' in poi && !!poi.registeredVenueId
    const marker = addPortalMapMarker(layers, [poi.lat, poi.lng], {
      title: poi.name,
      icon: poi.badgeIcon,
      tone: categoryToneMap[poi.category],
      label: poi.name,
      photo: 'hotelId' in poi && poi.hotelId ? hotelPhotos.get(poi.hotelId) : 'photo' in poi ? poi.photo : undefined,
      description: `${poi.category} · 距${props.placeLabel ?? (props.selectedHotel ? '酒店' : props.selectedSpot ? '景区' : props.selectedPlace ? '订单地点' : '球场')} ${poi.distanceText} · ${poi.address}`,
      highlight: nearbyPoiSummary(poi),
      actions: [
        { label: isRegisteredVenue ? '查看球馆详情' : '查看详情', run: () => openPoiDetail(poi) },
        ...mapNavigationActions(poi.name, poi.lat, poi.lng),
      ],
    }, 'starLevel' in poi && poi.starLevel === 5 ? 380 : 280)

    marker.on('click', () => {
      emit('select-poi', key)
      focusPoiOnMap(key)
    })

    poiMarkers.set(key, { marker, poi })
  }
  updatePoiLabels()
}

function renderOverlays(animatePan = false, fitCourtView = true) {
  if (!map || !overlayGroup) return
  overlayGroup.clearLayers()
  clearFocusHighlight(false)
  locationMarkers.clear()
  venueMarkers.clear()
  hotelMarkers.clear()
  poiMarkers.clear()

  if (props.mode === 'traffic') {
    renderTraffic(overlayGroup)
    return
  }
  if (props.mode === 'courts' && !props.selectedHotel && !props.selectedSpot && !props.selectedPlace && !props.venues?.length) {
    map.setView(JINGSHAN_MAP_CENTER, 14)
    return
  }

  const focusedVenueId = venueToReopen === props.selectedVenue?.id ? venueToReopen : undefined
  venueToReopen = undefined
  const center = activeCenter.value
  const meters = radiusMeters.value
  const targetZoom = meters >= 5000 ? 12 : meters >= 3000 ? 13 : meters >= 2000 ? 14 : 15

  if (props.mode !== 'courts' && !focusedVenueId) {
    if (animatePan) map.flyTo(center, targetZoom, { duration: 0.55 })
    else map.setView(center, targetZoom)
  }

  if (nearbyVisible.value) {
    L.circle(center, {
      radius: meters,
      color: '#657bda',
      weight: 2,
      dashArray: '8 6',
      fillColor: '#8097ee',
      fillOpacity: 0.065,
      interactive: false,
    }).addTo(overlayGroup)

    // 服务圈北缘范围标签
    if (props.radius) {
      const northLat = center[0] + meters / 111320
      addMapBadgeLabel(overlayGroup, [northLat, center[1]], `${props.radius}服务圈`, 'radius')
    }
  }

  if (props.mode === 'courts' && (fitCourtView || focusedVenueId)) fitCourtViewAt(center)

  const destination = props.selectedHotel ?? props.selectedSpot ?? props.selectedPlace
  if (props.hotelListings) {
    renderHotels(overlayGroup)
  } else if (destination) {
    const { name, address, lat, lng } = destination
    const photo = 'photo' in destination ? destination.photo as string : undefined
    const marker = addPortalMapMarker(overlayGroup, [lat, lng], {
      title: name, label: name.split('（')[0] || name, icon: props.placeIcon ?? (props.selectedPlace ? MAP_ICONS.scenic : props.selectedSpot ? MAP_ICONS.scenic : MAP_ICONS.hotel), tone: props.placeIcon ? 'court' : (props.selectedSpot ? 'scenic' : 'hotel'),
      photo, description: address, actions: mapNavigationActions(name, lat, lng),
    }, 750)
    marker.getElement()?.classList.add('is-context')
  } else {
    renderVenues(overlayGroup)
  }
  if (props.mode === 'amenities') {
    renderAmenities(overlayGroup)
  } else {
    renderCourtPois(overlayGroup)
  }

  if (focusedVenueId) {
    venueMarkers.get(focusedVenueId)?.openPopup()
  } else if (props.selectedPoiName && poiMarkers.has(props.selectedPoiName)) {
    focusPoiOnMap(props.selectedPoiName, false)
  }
}

function updateBasemap() {
  if (tileLayers) {
    setPortalMapTiles(tileLayers, baseType.value, (unavailable) => { basemapUnavailable.value = unavailable })
  }
}

onMounted(() => {
  if (!mapEl.value) return
  map = createPortalMap(mapEl.value, activeCenter.value, 15)
  map.on('zoomend', updatePoiLabels)
  if (props.mode === 'courts') map.options.zoomSnap = 0.5
  tileLayers = L.layerGroup().addTo(map)
  overlayGroup = L.layerGroup().addTo(map)
  focusGroup = L.layerGroup().addTo(map)
  updateBasemap()
  renderOverlays()
})

watch(baseType, updateBasemap)
watch(
  () => [
    props.venues,
    origin.value?.id,
    props.mode,
    props.radius,
    props.poiCategory,
    props.showNearbyRing,
    props.customAmenities,
    props.parkingLocations,
    props.trafficRoads,
    props.nearbyPois,
    props.hotelListings,
  ] as const,
  ([, venueId, mode, radius, , showRing], [, previousVenueId, previousMode, previousRadius, , prevShowRing]) => {
    const venueChanged = venueId !== previousVenueId
    renderOverlays(
      venueChanged,
      venueChanged || radius !== previousRadius || mode !== previousMode || showRing !== prevShowRing,
    )
  },
)
watch(() => props.selectedLocationId, openSelectedLocation)
defineExpose({
  openHotelLocation,
  openPoiDetail,
  openSelectedLocation,
  openVenueLocation,
  openPoiLocation,
  focusVenueFacility,
  resetViewToServiceCircle,
})

onUnmounted(() => map?.remove())
</script>

<template>
  <div
    class="service-map-shell"
    :class="{
      'portal-map-is-vector': baseType === 'vector',
    }"
  >
    <div ref="mapEl" class="service-map-canvas" :aria-label="mode === 'traffic' ? '赛事交通地图' : selectedHotel ? '酒店及周边服务地图' : selectedSpot ? '景区及周边服务地图' : '球场及周边服务地图'" />

    <!-- 左上角已定位点位提示胶囊 -->
    <div v-if="focusedHud && mode !== 'traffic'" class="map-focus-hud" role="status">
      <span class="map-focus-dot" />
      <span class="map-focus-icon" aria-hidden="true">{{ focusedHud.icon }}</span>
      <strong class="map-focus-name">{{ focusedHud.name }}</strong>
      <span class="map-focus-meta">{{ focusedHud.meta }}</span>
      <button type="button" class="map-focus-reset" @click="resetViewToServiceCircle">重置视野</button>
    </div>

    <MapBasemapSwitch v-model="baseType" />

    <div v-if="mode === 'traffic' && mappedTrafficRoads.length" class="road-legend" aria-label="管控路段图例">
      <template v-for="(style, status) in roadStyles" :key="status">
        <span v-if="mappedTrafficRoads.some(road => road.status === status)">
          <i :style="{ borderColor: style.color, borderTopStyle: style.border }" />{{ status }}
        </span>
      </template>
    </div>
    <div v-if="mode !== 'traffic'" class="portal-map-legend" aria-label="地图图例">
      <span v-if="mode === 'courts' && nearbyVisible && radius" class="legend-radius-tag">{{ radius }}</span>
      <span v-for="entry in mode === 'courts' ? visibleCourtLegend : amenityLegend" :key="entry.label" class="legend-item">
        <i class="legend-dot" :style="{ background: entry.color }" />
        <span>{{ entry.label }}</span>
      </span>
    </div>

    <p v-if="mode === 'courts' && origin && nearbyVisible && !activePois.length" class="portal-map-notice service-map-empty" role="status">
      当前 {{ radius ?? '1公里' }} 内暂无该业态，可切换 3公里 / 5公里
    </p>
    <p v-if="basemapUnavailable" class="portal-map-notice" role="status">暂时无法加载地图底图</p>
  </div>
</template>

<style scoped>
.road-legend { position: absolute; left: 10px; bottom: 28px; z-index: 410; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; max-width: calc(100% - 68px); padding: 7px 10px; border-radius: 8px; background: #fffffff5; box-shadow: 0 2px 10px #17372e20; font-size: 12px; pointer-events: none; }
.road-legend span { display: inline-flex; align-items: center; gap: 4px; }
.road-legend i { width: 20px; border-top-width: 3px; }
.service-map-empty { top: 54px; }
.service-map-shell {
  position: relative;
  height: var(--results-map-height, 470px);
  background: #e7f1ec;
  isolation: isolate;
  overflow: hidden;
}
.service-map-canvas { width: 100%; height: 100%; }

.map-focus-hud {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 420;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: calc(100% - 190px);
  padding: 6px 10px 6px 12px;
  border-radius: 10px;
  border: 1px solid rgba(11, 115, 82, 0.28);
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(10, 42, 32, 0.16);
  font-size: 12.5px;
}

.map-focus-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
  flex-shrink: 0;
}

.map-focus-icon {
  flex-shrink: 0;
  line-height: 1;
}

.map-focus-name {
  color: var(--ink);
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.map-focus-meta {
  color: var(--primary-dark);
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.map-focus-reset {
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

.map-focus-reset:hover {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

.legend-radius-tag {
  color: var(--primary-dark);
  font-weight: 900;
  padding-right: 8px;
  border-right: 1px solid var(--line);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
</style>
