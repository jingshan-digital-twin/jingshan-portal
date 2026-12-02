<script setup lang="ts">
import { quoteRoom } from './roomPricing'
import { computed, defineAsyncComponent, nextTick, reactive, ref, toRefs, watch } from 'vue'
import { recommendationStars } from './hotelRecommendation'
import StayDateCalendar from './StayDateCalendar.vue'
import PaginationBar from '../../components/PaginationBar.vue'
import { NEARBY_BUSINESS_POIS, haversineMeters, formatDistanceMeters } from '../../mock/venuePois'
import { HOTEL_PROFILES } from '../../mock/details'
import { BOOKING_DATES } from '../../mock/schedules'
import { usePortalStore } from '../../store/usePortalStore'
import type { HotelProfile, HotelRoom } from '../../types/portal'

const StayResultsMap = defineAsyncComponent(() => import('./StayResultsMap.vue'))
const { state, openHotelDetail, openActionModal, openNavigation, createQuickOrder } = usePortalStore()
const PAGE_SIZE = 8
const promotionMessage = '赛事安居活动 · 购房补贴 ¥50,000'
const typeLabels: Record<HotelProfile['category'], string> = {
  公寓: '网球公寓',
  赛事优惠: '赛事合作酒店',
  民宿: '特色民宿',
}
const filterSections = ['星级价格', '房型', '酒店设施'] as const
type FilterSection = typeof filterSections[number]
const facilityPatterns = {
  '免费停车': /免费停车|免费地下车库/,
  'Wi-Fi': /wi-?fi/i,
  '洗衣设施': /洗衣/,
  '充电设施': /充电/,
  '健身房': /健身房/,
  '独立厨房': /独立厨房/,
  '接送站服务': /接站|接送站|高铁专线接送/,
}
const roomPatterns = { '大床房': /大床/, '双床房': /双床/, '家庭亲子房': /亲子|家庭/, '三人房': /三人/, '套房': /套房/ }
const isNightlyRoom = (room: HotelRoom) => room.leaseUnit !== '/周' && room.leaseUnit !== '/月'
const hotelOffers = HOTEL_PROFILES.map((hotel) => ({
  hotel,
  rooms: hotel.rooms.filter(isNightlyRoom).sort((a, b) => a.eventPrice - b.eventPrice),
}))
const maxNightlyPrice = Math.max(100, ...hotelOffers.flatMap(({ rooms }) => rooms.map((room) => room.eventPrice)))
const priceLimit = Math.ceil(maxNightlyPrice / 100) * 100

function defaultConditions() {
  return {
    stars: 0, minRating: 0, minPrice: 0, maxPrice: priceLimit,
    roomStyle: undefined as keyof typeof roomPatterns | undefined,
    stayType: '' as HotelProfile['category'] | '', breakfast: '' as '' | 'included' | 'excluded',
    minArea: 0, neededRooms: 1, freeCancellation: false,
    stayFacilities: [] as (keyof typeof facilityPatterns)[],
  }
}
const filters = reactive(defaultConditions())
const { stars, minRating, minPrice, maxPrice, roomStyle, stayType, breakfast, minArea,
  neededRooms, freeCancellation, stayFacilities } = toRefs(filters)

function toggleSection(section: FilterSection | 'location') {
  panel.value = panel.value === section ? null : section
}

const keywordInput = ref('')
const stayKeyword = ref('')
const stayPage = ref(1)
const checkInDate = ref(BOOKING_DATES[0]!.iso)
const checkOutDate = ref(BOOKING_DATES[2]!.iso)
const staySort = ref<'default' | 'price' | 'rating' | 'reviews'>('default')
type Landmark = { name: string; address: string; lat: number; lng: number }
type LocationChoice = Landmark | { name: string; address: string; district: true }
const groups = ['网球场馆', '景区', '热门商圈', '行政区划'] as const
const group = ref<(typeof groups)[number]>('网球场馆')
const businessAreas = ['中百广场', '文峰广场', '轻机大道商业广场'].flatMap(name => {
  const point = NEARBY_BUSINESS_POIS.find(item => item.address.includes(name))
  return point ? [{ name, address: point.address.replace(/\d+楼$/, ''), lat: point.lat, lng: point.lng }] : []
})
const districtNames = [...new Set(HOTEL_PROFILES.flatMap(hotel =>
  hotel.region || hotel.address.match(/京山市(.+?(?:街道|镇|乡))/)?.[1] || []))]
const landmarks = computed<LocationChoice[]>(() => {
  if (group.value === '行政区划') return districtNames.map(name => ({
    name, district: true, address: HOTEL_PROFILES.filter(hotel => hotel.region === name || hotel.address.includes(name)).length + ' 家住宿',
  }))
  if (group.value === '热门商圈') return businessAreas
  if (group.value === '网球场馆') return state.courts
  return NEARBY_BUSINESS_POIS.filter(point => point.category === '景区')
})
function locationText(text: string) {
  return text.replace(/\s*(?:（[^（）]*）|\([^()]*\))/g, '').trim()
}
function locationLabel(point: LocationChoice, km: number) {
  return 'district' in point ? point.name : locationText(point.name) + ' · ' + km + '公里内'
}
const panel = ref<'location' | FilterSection | null>(null)
const origin = ref<LocationChoice>()
const radius = ref(3)
const promoCollapsed = ref(false)
const promoHintDismissed = ref(false)
const promoCloseButton = ref<HTMLButtonElement>()
const promoReminderButton = ref<HTMLButtonElement>()
const nightsCount = computed(() => (Date.parse(checkOutDate.value) - Date.parse(checkInDate.value)) / 86400000)
const priceTrack = computed(() => ({
  left: `${minPrice.value / priceLimit * 100}%`,
  right: `${100 - maxPrice.value / priceLimit * 100}%`,
}))

function updatePrice(event: Event, bound: 'min' | 'max') {
  const input = event.target as HTMLInputElement
  if (bound === 'min') {
    minPrice.value = Math.min(input.valueAsNumber, maxPrice.value)
    input.valueAsNumber = minPrice.value
  } else {
    maxPrice.value = Math.max(input.valueAsNumber, minPrice.value)
    input.valueAsNumber = maxPrice.value
  }
}

function searchStays() {
  stayKeyword.value = keywordInput.value.trim().toLowerCase()
  stayPage.value = 1
}

function resetStayFilters() {
  origin.value = undefined
  radius.value = 3
  panel.value = null
  keywordInput.value = ''
  stayKeyword.value = ''
  Object.assign(filters, defaultConditions())
  staySort.value = 'default'
  stayPage.value = 1
}

function clearConditions(section?: FilterSection) {
  if (!section || section === '星级价格') {
    stars.value = minRating.value = minPrice.value = 0
    maxPrice.value = priceLimit
  }
  if (!section || section === '房型') {
    stayType.value = breakfast.value = ''
    roomStyle.value = undefined
    minArea.value = 0
    neededRooms.value = 1
    freeCancellation.value = false
  }
  if (!section || section === '酒店设施') stayFacilities.value = []
}
function countsFor(filters: ReturnType<typeof defaultConditions>) {
  return {
  星级价格: [filters.stars, filters.minRating, filters.minPrice !== 0 || filters.maxPrice !== priceLimit].filter(Boolean).length,
  房型: [filters.stayType, filters.breakfast, filters.roomStyle, filters.minArea, filters.neededRooms > 1, filters.freeCancellation].filter(Boolean).length,
  酒店设施: filters.stayFacilities.length,
  }
}
const filterCounts = computed(() => countsFor(filters))

function includesBreakfast(room: HotelRoom) {
  return room.breakfast.startsWith('含') && room.breakfast.includes('早')
}

const filteredHotels = computed(() => {
  const list = hotelOffers.flatMap(({ hotel, rooms }) => {
    if (origin.value && 'district' in origin.value && hotel.region !== origin.value.name && !hotel.address.includes(origin.value.name)) return []
    const meters = origin.value && 'lat' in origin.value ? haversineMeters(origin.value.lat, origin.value.lng, hotel.lat, hotel.lng) : undefined
    if (meters !== undefined && meters > radius.value * 1000) return []
    if (filters.stayType && hotel.category !== filters.stayType) return []
    if (filters.stars && recommendationStars(hotel.rating) !== filters.stars) return []
    if (hotel.rating < filters.minRating) return []
    if (!filters.stayFacilities.every((facility) =>
      hotel.facilities.some(item => facilityPatterns[facility].test(item)),
    )) return []

    const query = stayKeyword.value
    const matchesHotel = [hotel.name, hotel.address, typeLabels[hotel.category]].some((text) => text.toLowerCase().includes(query))
    const matchesLongStay = hotel.rooms.some((offer) => !isNightlyRoom(offer) && offer.name.toLowerCase().includes(query))
    const room = rooms.find(offer =>
      offer.remaining >= filters.neededRooms &&
      offer.eventPrice >= filters.minPrice && offer.eventPrice <= filters.maxPrice &&
      (!filters.roomStyle || roomPatterns[filters.roomStyle].test(offer.name + ' ' + offer.bed)) &&
      parseFloat(offer.area) >= filters.minArea &&
      (!filters.breakfast || includesBreakfast(offer) === (filters.breakfast === 'included')) &&
      (!filters.freeCancellation || /免费取消|免费退/.test(offer.cancelRule)) &&
      (matchesHotel || matchesLongStay || offer.name.toLowerCase().includes(query))
    )
    if (!room) return []
    return [{ hotel, room, location: origin.value && meters !== undefined ? `距${locationText(origin.value.name)} ${formatDistanceMeters(meters)}` : hotel.distanceToCourt }]
  })

  return list.sort((a, b) => {
    if (staySort.value === 'price') return a.room.eventPrice - b.room.eventPrice
    if (staySort.value === 'rating') return b.hotel.rating - a.hotel.rating
    if (staySort.value === 'reviews') return b.hotel.reviewCount - a.hotel.reviewCount
    return 0
  })
})

function setStayDates(arrival: string, departure: string) {
  checkInDate.value = arrival
  checkOutDate.value = departure
}
const visibleCards = computed(() => {
  const start = (stayPage.value - 1) * PAGE_SIZE
  return filteredHotels.value.slice(start, start + PAGE_SIZE)
})

watch(filteredHotels, () => { stayPage.value = 1 })


async function togglePromotion() {
  promoCollapsed.value = !promoCollapsed.value
  promoHintDismissed.value = false
  await nextTick()
  const button = promoCollapsed.value ? promoReminderButton.value : promoCloseButton.value
  button?.focus({ preventScroll: true })
}

function openStayDetail(hotelId: string, roomId: string) {
  openHotelDetail(hotelId, { checkIn: checkInDate.value, checkOut: checkOutDate.value, roomId })
}

function navigateToHotel(hotel: HotelProfile) {
  openNavigation({
    placeName: hotel.name,
    address: hotel.address, phone: hotel.phone,
    lng: hotel.lng,
    lat: hotel.lat,
    distance: hotel.distanceToCourt,
    driveMin: '约 5 分钟',
    tip: `${hotel.openYear} · 前台电话 ${hotel.phone}`,
  })
}

function bookStay(hotel: HotelProfile, room: HotelRoom) {
  const quote = quoteRoom(room, nightsCount.value, 1)
  const arrival = BOOKING_DATES.find((day) => day.iso === checkInDate.value)?.shortDate
  const departure = BOOKING_DATES.find((day) => day.iso === checkOutDate.value)?.shortDate
  createQuickOrder(
    '住宿',
    `${hotel.name} · ${room.name}`,
    `${arrival}入住 - ${departure}离店（共${nightsCount.value}晚） · 已核销电子票根 ${state.ticketStubCode} · ${room.breakfast}`,
    quote.total,
    60,
    0,
    { fields: [{ label: '住宿日期', value: `${arrival} 至 ${departure}（${nightsCount.value}晚）` }, { label: '房型', value: room.name }, ...quote.fields] },
  )
}
</script>

<template>
  <section>


    <div class="promo-banner stay-promo mb-16" :class="{ 'stay-promo-collapsed': promoCollapsed }">
      <div id="stay-promo-content" class="stay-promo-content" :inert="promoCollapsed">
        <div class="stay-promo-copy">
          <span class="stay-promo-house" aria-hidden="true">🏠</span>
          <strong>{{ promotionMessage }}</strong>
        </div>
        <div class="stay-promo-actions">
          <button
            type="button"
            class="btn-orange"
            @click="openActionModal({ type: 'inquiry', demo: true, title: '看房专车意向', subtitle: '温泉世家 / 网球新城', submitLabel: '提交看房意向' })"
          >
            填写看房意向
          </button>
          <button
            ref="promoCloseButton"
            type="button"
            class="stay-promo-close"
            aria-label="关闭购房补贴条幅"
            @click="togglePromotion"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </div>
    </div>

    <div class="stay-layout">
      <div class="stay-controls" aria-label="住宿筛选" @keydown.esc="panel = null">
        <form class="stay-search" aria-label="搜索住宿" @submit.prevent="searchStays">
          <StayDateCalendar :arrival="checkInDate" :departure="checkOutDate" :today="BOOKING_DATES[0]!.iso"
            @select="setStayDates" />
          <div class="stay-filter-tools">
            <button type="button" class="filter-chip" :aria-expanded="panel === 'location'" :class="{ chosen: origin }" @click="toggleSection('location')">
              <span>{{ origin ? locationLabel(origin, radius) : '位置距离' }}</span>
            </button>
            <button v-for="section in filterSections" :key="section" type="button" class="filter-chip"
              :aria-expanded="panel === section" :class="{ chosen: filterCounts[section] }"
              @click="toggleSection(section)">
              <span>{{ section }}{{ filterCounts[section] ? ' · ' + filterCounts[section] : '' }}</span>
            </button>
            <button type="button" class="stay-reset" @click="resetStayFilters">重置筛选</button>
          </div>
          <div class="stay-query">
            <input v-model="keywordInput" class="stay-keyword" type="search" aria-label="住宿关键词" placeholder="搜索酒店、商圈、地址或房型" />
            <button type="submit" class="stay-search-btn"><span class="search-icon" aria-hidden="true"></span>搜索住宿</button>
          </div>
        </form>
        <div v-if="panel === 'location'" class="location-panel">
          <div v-if="group !== '行政区划'" class="range-row"><strong>直线距离</strong>
            <button v-for="km in [0.5, 1, 3, 5, 10]" :key="km" class="range-option" :aria-pressed="km === radius" @click="radius = km">{{ km === 0.5 ? '500 米' : km + ' 公里' }}内</button>
          </div>
          <div class="landmark-browser">
            <div class="landmark-groups">
              <button v-for="name in groups" :key="name" :aria-pressed="group === name" @click="group = name">{{ name }}</button>
            </div>
            <div class="landmark-list" :key="group">
              <button v-for="point in landmarks" :key="point.name" :aria-pressed="origin?.name === point.name" @click="origin = point">
                <span><strong>{{ locationText(point.name) }}</strong><small>{{ locationText(point.address) }}</small></span>
                <b v-if="origin?.name === point.name" aria-hidden="true">✓</b>
              </button>
            </div>
          </div>
          <div class="location-footer">
            <span>{{ origin ? locationLabel(origin, radius) : '请选择位置' }}</span>
            <button class="btn-ghost" @click="origin = undefined; radius = 3">清空</button>
          </div>
        </div>
        <div v-if="panel && panel !== 'location'" class="stay-filter-panel">
          <div class="condition-content">
            <template v-if="panel === '星级价格'">
          <fieldset class="stay-price-filter">
            <legend>每晚房价</legend>
            <div class="stay-price-values">
              <span>¥{{ minPrice }}</span><span>¥{{ maxPrice }}</span>
            </div>
            <div class="stay-price-slider">
              <span class="stay-price-track" :style="priceTrack" />
              <input type="range" aria-label="最低每晚房价" min="0" :max="priceLimit" :value="minPrice" :class="{ 'at-limit': minPrice === priceLimit }" @input="updatePrice($event, 'min')" />
              <input type="range" aria-label="最高每晚房价" min="0" :max="priceLimit" :value="maxPrice" @input="updatePrice($event, 'max')" />
            </div>
          </fieldset>

              <fieldset class="condition-row"><legend>住客评分</legend><div>
                <button type="button" :aria-pressed="minRating === 0" @click="minRating = 0">不限</button>
                <button type="button" v-for="score in [4.8,4.9]" :key="score" :aria-pressed="minRating === score" @click="minRating = score"> {{ score }} 分及以上</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>京网推荐星级</legend><div>
                <button v-for="value in [0,4,5]" :key="value" :aria-pressed="stars === value" @click="stars = value">{{ value ? value + '星推荐' : '不限' }}</button>
              </div></fieldset>
            </template>
            <template v-else-if="panel === '房型'">
              <fieldset class="condition-row"><legend>住宿类型</legend><div>
                <button type="button" :aria-pressed="stayType === ''" @click="stayType = ''">不限</button>
                <button type="button" v-for="(label, value) in typeLabels" :key="value" :aria-pressed="stayType === value" @click="stayType = value">{{ label }}</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>房型</legend><div>
                <button type="button" :aria-pressed="roomStyle === undefined" @click="roomStyle = undefined">不限</button>
                <button type="button" v-for="(_, name) in roomPatterns" :key="name" :aria-pressed="roomStyle === name" @click="roomStyle = name">{{ name }}</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>房间面积</legend><div>
                <button type="button" :aria-pressed="minArea === 0" @click="minArea = 0">不限</button>
                <button type="button" v-for="size in [35,45,60]" :key="size" :aria-pressed="minArea === size" @click="minArea = size">{{ size }}㎡及以上</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>早餐</legend><div>
                <button type="button" :aria-pressed="breakfast === ''" @click="breakfast = ''">不限</button>
                <button type="button" :aria-pressed="breakfast === 'included'" @click="breakfast = 'included'">含早餐</button>
                <button type="button" :aria-pressed="breakfast === 'excluded'" @click="breakfast = 'excluded'">不含早餐</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>同房型可订数量</legend><div>
                <button type="button" v-for="qty in [1,2,3,5]" :key="qty" :aria-pressed="neededRooms === qty" @click="neededRooms = qty">{{ qty }} 间及以上</button>
              </div></fieldset>
              <fieldset class="condition-row"><legend>取消政策</legend><div>
                <button type="button" :aria-pressed="freeCancellation === false" @click="freeCancellation = false">不限</button>
                <button type="button" :aria-pressed="freeCancellation === true" @click="freeCancellation = true">支持免费取消</button>
              </div></fieldset>
            </template>
            <template v-else-if="panel === '酒店设施'">
              <fieldset class="condition-row"><legend>常用设施与服务（可多选）</legend><div>
                <label v-for="(_, name) in facilityPatterns" :key="name"><input type="checkbox" v-model="stayFacilities" :value="name" />{{ name }}</label>
              </div></fieldset>
            </template>
          </div>
          <div class="location-footer"><span aria-live="polite">已选 {{ filterCounts[panel] }} 项条件</span>
            <button class="btn-ghost" @click="clearConditions(panel)">清空本组</button>
          </div>
        </div>
      </div>

      <div class="stay-results">
        <div class="stay-results-heading">
          <h2 aria-live="polite">京山住宿 <span>{{ filteredHotels.length }} 家</span></h2>
          <div class="stay-results-actions">
            <div
              v-if="promoCollapsed"
              class="stay-promo-reminder"
              :class="{ 'stay-promo-hint-dismissed': promoHintDismissed }"
              @pointerleave="promoHintDismissed = false"
            >
              <button
                ref="promoReminderButton"
                type="button"
                class="stay-promo-info"
                aria-label="展开购房补贴活动"
                aria-controls="stay-promo-content"
                aria-describedby="stay-promo-hint"
                @click="togglePromotion"
                @keydown.esc.stop="promoHintDismissed = true"
                @blur="promoHintDismissed = false"
              >
                <span aria-hidden="true">i</span>
              </button>
              <p id="stay-promo-hint" class="stay-promo-hint" role="tooltip">{{ promotionMessage }}</p>
            </div>
            <label class="stay-sort">
              <span>排序</span>
              <select v-model="staySort" class="dd-select">
                <option value="default">综合推荐</option>
                <option value="price">价格从低到高</option>
                <option value="rating">评分最高</option>
                <option value="reviews">点评最多</option>
              </select>
            </label>
          </div>
        </div>

        <StayResultsMap :listings="filteredHotels" @detail="openStayDetail" />
        
        
      </div>
    </div>
  </section>
</template>

<style scoped>
.stay-search {
  display: grid;
  grid-template-columns: minmax(205px, .85fr) minmax(465px, 1.8fr) minmax(215px, 1fr);
  align-items: center;
  gap: clamp(14px, 2vw, 30px);
  padding: 16px 20px;
}
.stay-search :deep(.date-trigger) { height: 48px; justify-content: space-between; line-height: 1.2; }
.stay-search :deep(.date-trigger b) { border-radius: 6px; background: #e1f1e8; padding: 4px 8px; white-space: nowrap; }
.stay-filter-tools { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)) auto; gap: 8px; align-items: center; }
.stay-filter-tools .filter-chip {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  min-width: 0; height: 48px; padding-inline: 12px; border-radius: 10px;
}
.stay-filter-tools .filter-chip span { margin: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.stay-filter-tools .filter-chip::after { content: ''; width: 6px; height: 6px; flex: none; border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: translateY(-2px) rotate(45deg); }
.stay-filter-tools .filter-chip[aria-expanded=true]::after { transform: translateY(2px) rotate(225deg); }
.stay-search .stay-reset { padding: 8px 4px; color: var(--ink-2); cursor: pointer; }
.stay-query { height: 48px; min-width: 0; display: flex; align-items: stretch; padding: 3px; border: 1px solid #cbdcd5; border-radius: 11px; background: #fafcfb; }
.stay-query:focus-within { border-color: var(--primary); }
.stay-keyword { flex: 1; min-width: 0; border: 0; padding: 0 10px; background: transparent; color: var(--ink); font: inherit; font-size: 14px; outline: none; }
.stay-search-btn { display: inline-flex; align-items: center; justify-content: center; gap: 9px; flex: none; padding-inline: 14px; border: 0; border-radius: 8px; background: #096849; color: #fff; font: inherit; font-size: 14px; font-weight: 650; cursor: pointer; }
.stay-search-btn:hover { background: #07553d; }
.stay-search-btn:focus-visible { outline: 2px solid #096849; outline-offset: 3px; }
.search-icon { position: relative; width: 13px; height: 13px; margin: 0 2px 2px 0; border: 1.7px solid currentColor; border-radius: 50%; }
.search-icon::after { content: ''; position: absolute; right: -5px; bottom: -2px; width: 6px; height: 2px; background: currentColor; transform: rotate(45deg); border-radius: 2px; }

.stay-promo {
  display: grid;
  width: 100%;
  height: 78px;
  margin-left: auto;
  padding: 0;
  border-radius: 0;
  overflow: hidden;
  transition: width 280ms ease, height 280ms ease, border-radius 280ms ease, border-width 280ms ease, margin-bottom 280ms ease;
}

.stay-promo-collapsed { width: 36px; height: 0; margin-bottom: 0; border-width: 0; border-radius: 50%; }

.stay-promo-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;
  min-height: 0;
  padding: 0 18px 0 22px;
  overflow: hidden;
  transition: opacity 150ms ease;
}

.stay-promo-collapsed .stay-promo-content { opacity: 0; }
.stay-promo-copy, .stay-promo-actions { display: flex; align-items: center; gap: 10px; }
.stay-promo-copy { gap: 12px; color: #542600; font-size: 17.5px; }
.stay-promo-actions { flex-shrink: 0; }
.stay-promo-house {
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 5px;
  background: var(--accent);
  font-size: 22px;
}

.stay-promo-close, .stay-promo-info {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #7f471f;
  font-size: 22px;
  cursor: pointer;
}

.stay-promo-close:hover, .stay-promo-info:hover { background: #f8dfc9; }
.stay-promo-reminder { position: relative; z-index: 5; }
.stay-promo-info {
  width: 36px;
  height: 36px;
  border: 1px solid #f7c799;
  background: #fff7ee;
  animation: stay-promo-info-in 280ms ease both;
}
.stay-promo-info span {
  display: grid;
  place-items: center;
  width: 17px;
  height: 17px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
}

@keyframes stay-promo-info-in {
  0%, 55% { opacity: 0; transform: scale(0.7); }
  100% { opacity: 1; transform: none; }
}

.stay-promo-hint {
  position: absolute;
  top: 100%;
  right: 0;
  width: 300px;
  padding: 10px 12px;
  border: 1px solid #f7c799;
  border-radius: 7px;
  background: #fff9f2;
  box-shadow: var(--shadow-md);
  color: #542600;
  font-size: 13px;
  visibility: hidden;
  opacity: 0;
  transition: opacity 150ms ease, visibility 150ms ease;
}

.stay-promo-reminder:not(.stay-promo-hint-dismissed):hover .stay-promo-hint,
.stay-promo-reminder:not(.stay-promo-hint-dismissed) .stay-promo-info:focus-visible + .stay-promo-hint {
  visibility: visible;
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .stay-promo, .stay-promo-content, .stay-promo-hint { transition: none; }
  .stay-promo-info { animation: none; }
}

.stay-layout { display: grid; gap: 12px; }
.stay-controls { border: 1px solid var(--line); background: white; border-radius: 14px; min-width: 0; }
.range-row, .location-footer { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px 16px; }
.filter-chip, .range-option, .landmark-browser button { cursor: pointer; color: var(--ink); }
.filter-chip, .range-option { font: inherit; font-size: 14px; padding: 7px 14px; border: 1px solid var(--line); border-radius: 8px; background: white; }
.filter-chip span { margin-left: 5px; }
.filter-chip[aria-expanded=true], .filter-chip[aria-pressed=true], .filter-chip.chosen, .range-option[aria-pressed=true] { background: #eaf7f1; color: #086642; border-color: #86bfa9; }
.stay-reset { margin-left: auto; border: 0; background: transparent; font-size: 13px; }
.range-row, .location-footer, .stay-filter-panel { border-top: 1px solid var(--line); }
.range-row strong { font-size: 14px; margin-right: 6px; }
.range-option { background: #f5f8f7; border-color: transparent; }
.landmark-browser { display: grid; grid-template-columns: clamp(95px, 16%, 165px) 1fr; border-top: 1px solid var(--line); }
.landmark-groups { background: #f5f8f7; }
.landmark-browser button { display: flex; width: 100%; text-align: left; border: 0; background: transparent; padding: 12px 16px; font-size: 14px; }
.landmark-groups button[aria-pressed=true] { background: white; box-shadow: inset 3px 0 var(--primary); color: var(--primary-dark); font-weight: 700; }
.landmark-list { max-height: 255px; overflow: auto; }
.landmark-list button { justify-content: space-between; align-items: center; border-bottom: 1px solid #eff3f1; }
.landmark-list button:hover, .landmark-list button[aria-pressed=true] { background: #f1faf5; color: var(--primary-dark); }
.landmark-list small { display: block; margin-top: 3px; color: var(--ink-3); }
.location-footer { justify-content: flex-end; }
.location-footer span { margin-right: auto; font-size: 13px; color: var(--ink-2); }
.condition-content { padding: 18px 20px; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,240px),1fr)); align-items: start; gap: 20px; }
.condition-content .stay-price-filter { max-width: 460px; }
.condition-row { border: 0; margin: 0; padding: 0; min-width: 0; }
.condition-row legend { font-weight: 700; font-size: 14px; margin-bottom: 8px; }
.condition-row div { display: flex; flex-wrap: wrap; gap: 6px; }
.condition-row button,.condition-row label { display: inline-flex; gap: 6px; align-items: center; border: 1px solid var(--line); padding: 6px 10px; border-radius: 8px; background: white; color: var(--ink); font-size: 13px; cursor: pointer; }
.condition-row button[aria-pressed=true],.condition-row label:has(:checked) { background: #eaf7f1; color: var(--primary-dark); border-color: #86bfa9; }
.condition-row input { accent-color: var(--primary); }
.stay-filter-panel .location-footer { grid-column: 1 / -1; }
.stay-price-values, .stay-results-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
@media (max-width: 1080px) {
  .stay-search { grid-template-columns: minmax(205px,.7fr) minmax(465px,1.3fr); padding: 12px; gap: 10px; }
  .stay-query { grid-column: 1 / -1; }
  .range-row, .location-footer { padding: 10px; }
  .filter-chip, .range-option { padding: 6px 9px; }
  .stay-results { min-width: 0; }
}
@media (max-width: 760px) {
  .stay-search { grid-template-columns: minmax(0,1fr); }
  .stay-filter-tools { grid-template-columns: repeat(4,minmax(0,1fr)); gap: 6px; }
  .stay-filter-tools .filter-chip { padding: 6px; height: 40px; gap: 3px; }
  .stay-reset { grid-column: 1 / -1; justify-self: end; }
}
.stay-price-filter { min-width: 0; padding: 0 1px 9px; border: 0; border-bottom: 1px solid var(--line); }
.stay-price-filter legend { color: var(--ink-2); font-size: 13px; font-weight: 800; }
.stay-price-values { margin: 4px 0; color: var(--primary-dark); font-size: 13px; font-weight: 700; }
.stay-price-slider { position: relative; height: 24px; }
.stay-price-slider::before, .stay-price-track { position: absolute; top: 10px; height: 4px; border-radius: 4px; }
.stay-price-slider::before { content: ''; inset-inline: 0; background: var(--line); }
.stay-price-track { background: var(--primary); }
.stay-price-slider input { position: absolute; inset: 0; width: 100%; height: 24px; appearance: none; background: transparent; pointer-events: none; }
.stay-price-slider input::-webkit-slider-thumb { width: 16px; height: 16px; appearance: none; border: 2px solid var(--primary); border-radius: 50%; background: white; cursor: ew-resize; pointer-events: auto; }
.stay-price-slider input::-moz-range-thumb { width: 13px; height: 13px; border: 2px solid var(--primary); border-radius: 50%; background: white; cursor: ew-resize; pointer-events: auto; }
.stay-price-slider input:focus { z-index: 1; }
.stay-price-slider input.at-limit { z-index: 2; }

.stay-results-heading { min-height: 44px; margin-bottom: 12px; }
.stay-results-heading h2 { display: flex; align-items: center; gap: 10px; font-size: 20px; }
.stay-results-heading h2 span { color: var(--primary-dark); font-size: 14px; }
.stay-results-actions { display: flex; align-items: center; gap: 10px; }
.stay-sort { display: flex; align-items: center; gap: 8px; color: var(--ink-2); font-size: 13px; }
.stay-sort select { width: 145px; height: 36px; }
.stay-cards { display: grid; gap: 12px; }
.stay-card { display: grid; grid-template-columns: minmax(180px, 28%) minmax(0, 1fr); border-radius: 9px; overflow: hidden; }
.stay-card-photo { position: relative; display: block; min-height: 178px; border: 0; background: var(--primary-light); cursor: pointer; }
.stay-card-photo:focus-visible { outline-offset: -3px; }
.stay-card-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.stay-card-type { position: absolute; top: 10px; left: 10px; padding: 2px 8px; border-radius: 4px; background: var(--surface); color: var(--primary-dark); font-size: 12px; font-weight: 800; }
.stay-card-info { padding: 13px 15px; }
.stay-card-info h3 { font-size: 18px; line-height: 1.4; }
.stay-card-meta { display: flex; align-items: center; gap: 8px; margin: 5px 0; color: var(--ink-2); font-size: 13px; }
.stay-score { padding: 1px 6px; border-radius: 4px; background: var(--primary); color: white; font-weight: 800; }
.stay-location { color: var(--ink-2); font-size: 13px; }
.stay-location button { margin-left: 6px; font-weight: 700; }
.stay-offer { display: flex; align-items: end; justify-content: space-between; gap: 12px; margin-top: 9px; padding: 9px 11px; border-radius: 6px; background: #f2f8f5; font-size: 13px; }
.stay-offer p { color: var(--ink-2); }
.stay-offer .stay-cancel { color: var(--primary-dark); }
.stay-offer-actions { flex-shrink: 0; text-align: right; }
.stay-card-price { color: var(--primary-dark); font-size: 22px; font-weight: 900; line-height: 1.4; }
.stay-card-price small { font-size: 12px; font-weight: 600; }
.stay-offer-actions button { margin-top: 4px; padding: 5px 12px; border-radius: 5px; font-size: 13px; }
.stay-empty { display: grid; justify-items: center; gap: 12px; padding: 36px; border-radius: 8px; }
.stay-compare { margin-top: 14px; border-radius: 8px; }
.stay-compare summary { padding: 10px 14px; font-weight: 800; cursor: pointer; }
.stay-compare-actions { white-space: nowrap; }
.stay-compare-actions button { margin-right: 5px; padding: 4px 8px; font-size: 12px; }
</style>
