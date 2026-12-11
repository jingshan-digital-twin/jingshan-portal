<script setup lang="ts">
import { computed, watch } from 'vue'
import { formatHourRange } from '../../mock/schedules'
import type { JourneyMode, JourneyStep } from '../../store/journeyState'
import { useJourneyState } from '../../store/journeyState'
import { viewOrderReceipt } from '../../store/reservationFlow'
import { useTripSheetStore, type TripSheet, type TripStop } from '../../store/tripSheetStore'
import { usePortalStore } from '../../store/usePortalStore'
import type { PortalOrder } from '../../types/portal'
import JourneyStepPlaySummary, { type SummaryTimelineItem } from './JourneyStepPlaySummary.vue'
import JourneyStepTarget from './JourneyStepTarget.vue'
import JourneyStepTransitStay from './JourneyStepTransitStay.vue'
import {
  buildVenueSlots,
  getJourneyDates,
  getMatchedReturnBundles,
  getNearbyHotels,
  getNearbyParking,
  getNearbyRestaurants,
  getOpenDivisions,
  getRailShuttleLines,
  getRecommendedSpots,
  getSelectableTournaments,
  resolveVenueAnchor,
} from './journeyData'

const props = defineProps<{
  mode: JourneyMode
}>()

const {
  journeyStep,
  journeyDrafts,
  openJourney,
  setJourneyStep,
  prevJourneyStep,
  returnFromJourney,
} = useJourneyState()
const { addTripSheet, openTripSheet, requestProfileTab } = useTripSheetStore()
const {
  state,
  players,
  accountOrders,
  currentAccount,
  memberTier,
  switchModule,
  navigateToModulePage,
  openDetailPage,
  openHotelDetail,
  openVenueDetail,
  openTourSpotDetail,
  openNavigation,
  recordPoints,
  dismissToast,
  showToast,
} = usePortalStore()

const step = computed<JourneyStep>(() => journeyStep.value)
const draft = computed(() => journeyDrafts[props.mode])

const tournaments = getSelectableTournaments()
const dates = getJourneyDates()

function ensureDraftInitialized() {
  const d = draft.value
  if (d.initialized) return
  d.selectedTournamentId = tournaments[0]?.id ?? ''
  d.selectedDivisionId = tournaments[0] ? (getOpenDivisions(tournaments[0])[0]?.id ?? '') : ''
  d.selectedPlayerIds = players.value[0] ? [players.value[0].id] : []
  d.selectedVenueId = state.courts[0]?.id ?? ''
  d.selectedCourtId = state.courts[0]?.courts.find((c) => !c.closed)?.id ?? ''
  d.selectedDateIso = dates[0]?.iso ?? ''
  d.initialized = true
}

watch(
  () => props.mode,
  () => ensureDraftInitialized(),
  { immediate: true },
)

const createdOrderIds = computed<string[]>({
  get: () => draft.value.createdOrderIds,
  set: (v) => { draft.value.createdOrderIds = v },
})
const syncedOrders = computed(() =>
  createdOrderIds.value
    .map((id) => accountOrders.value.find((o) => o.id === id))
    .filter((o): o is PortalOrder => Boolean(o)),
)

// 第 1 步状态：赛事或球馆（持久化在 journeyDrafts，查看详情或跨模块返回后不丢失）
const selectedTournamentId = computed<string>({
  get: () => draft.value.selectedTournamentId,
  set: (v) => { draft.value.selectedTournamentId = v },
})
const selectedDivisionId = computed<string>({
  get: () => draft.value.selectedDivisionId,
  set: (v) => { draft.value.selectedDivisionId = v },
})
const selectedPlayerIds = computed<string[]>({
  get: () => draft.value.selectedPlayerIds,
  set: (v) => { draft.value.selectedPlayerIds = v },
})

const selectedVenueId = computed<string>({
  get: () => draft.value.selectedVenueId,
  set: (v) => { draft.value.selectedVenueId = v },
})
const selectedCourtId = computed<string>({
  get: () => draft.value.selectedCourtId,
  set: (v) => { draft.value.selectedCourtId = v },
})
const selectedDateIso = computed<string>({
  get: () => draft.value.selectedDateIso,
  set: (v) => { draft.value.selectedDateIso = v },
})
const selectedSlotKeys = computed<string[]>({
  get: () => draft.value.selectedSlotKeys,
  set: (v) => { draft.value.selectedSlotKeys = v },
})

// 第 2 步状态：交通
const transitMode = computed<'rail' | 'drive'>({
  get: () => draft.value.transitMode,
  set: (v) => { draft.value.transitMode = v },
})
const selectedTransitLabel = computed<string>({
  get: () => draft.value.selectedTransitLabel,
  set: (v) => { draft.value.selectedTransitLabel = v },
})

// 第 3 步状态：住宿
const selectedHotelId = computed<string | null>({
  get: () => draft.value.selectedHotelId,
  set: (v) => { draft.value.selectedHotelId = v },
})
const selectedRoomId = computed<string | null>({
  get: () => draft.value.selectedRoomId,
  set: (v) => { draft.value.selectedRoomId = v },
})
const hotelNights = computed<number>({
  get: () => draft.value.hotelNights,
  set: (v) => { draft.value.hotelNights = v },
})

// 第 4 步状态：吃与玩
const selectedRestaurantId = computed<string | null>({
  get: () => draft.value.selectedRestaurantId,
  set: (v) => { draft.value.selectedRestaurantId = v },
})
const selectedSpotId = computed<string | null>({
  get: () => draft.value.selectedSpotId,
  set: (v) => { draft.value.selectedSpotId = v },
})
const selectedBundleId = computed<string | null>({
  get: () => draft.value.selectedBundleId,
  set: (v) => { draft.value.selectedBundleId = v },
})

watch(
  players,
  (list) => {
    if (!selectedPlayerIds.value.length && list[0]) {
      selectedPlayerIds.value = [list[0].id]
    }
  },
  { immediate: true },
)

const stepsMeta = computed(() => [
  { id: 1 as const, label: props.mode === 'match' ? '选比赛与报名' : '选球馆与时段' },
  { id: 2 as const, label: '怎么去' },
  { id: 3 as const, label: '住哪' },
  { id: 4 as const, label: '吃与玩' },
  { id: 5 as const, label: '确认行程' },
])

const activeTournament = computed(
  () => tournaments.find((t) => t.id === selectedTournamentId.value) ?? tournaments[0],
)
const activeDivision = computed(() =>
  activeTournament.value
    ? getOpenDivisions(activeTournament.value).find((d) => d.id === selectedDivisionId.value) ??
      getOpenDivisions(activeTournament.value)[0]
    : undefined,
)
const activeVenue = computed(
  () => state.courts.find((c) => c.id === selectedVenueId.value) ?? state.courts[0],
)

const anchor = computed(() => {
  if (props.mode === 'match' && activeTournament.value) {
    return resolveVenueAnchor(activeTournament.value.venueId, state.courts, activeTournament.value.venue)
  }
  return resolveVenueAnchor(activeVenue.value?.id, state.courts, activeVenue.value?.name)
})

const currentVenueSlots = computed(() => {
  if (!activeVenue.value) return []
  return buildVenueSlots(
    activeVenue.value,
    selectedDateIso.value,
    state.bookedCourtKeys,
    memberTier.value.discount,
    selectedCourtId.value,
  )
})

const chosenSlots = computed(() =>
  currentVenueSlots.value.filter((s) => selectedSlotKeys.value.includes(s.key)),
)

const shuttleLines = getRailShuttleLines()
const nearbyParking = computed(() => getNearbyParking(anchor.value, state.parkingLots))
const nearbyHotels = computed(() => getNearbyHotels(anchor.value, 4))
const nearbyRestaurants = computed(() => getNearbyRestaurants(anchor.value, 4))
const recommendedSpots = computed(() => getRecommendedSpots(anchor.value, 4))
const returnBundles = computed(() => getMatchedReturnBundles(currentAccount.value.origin))

// 自动默认选中离场馆最近的酒店（如用户未手动取消）
watch(
  nearbyHotels,
  (list) => {
    if (selectedHotelId.value === null && list[0] && step.value === 1) {
      // 保持用户自主勾选，不强绑
    }
  },
  { immediate: true },
)

const chosenHotel = computed(() => nearbyHotels.value.find((h) => h.hotel.id === selectedHotelId.value))
const chosenRoom = computed(() =>
  chosenHotel.value?.hotel.rooms.find((r) => r.id === selectedRoomId.value) ?? chosenHotel.value?.hotel.rooms[0],
)
const chosenRestaurant = computed(() =>
  nearbyRestaurants.value.find((r) => r.shop.id === selectedRestaurantId.value),
)
const chosenSpot = computed(() => recommendedSpots.value.find((s) => s.spot.id === selectedSpotId.value))
const chosenBundle = computed(() => returnBundles.value.find((b) => b.id === selectedBundleId.value))

const primaryFee = computed(() => {
  if (props.mode === 'match') {
    const count = Math.max(1, selectedPlayerIds.value.length)
    return (activeDivision.value?.fee ?? 0) * count
  }
  return chosenSlots.value.reduce((sum, s) => sum + s.memberPrice, 0)
})

const hotelFee = computed(() =>
  chosenHotel.value && chosenRoom.value ? chosenRoom.value.eventPrice * hotelNights.value : 0,
)
const spotFee = computed(() => (chosenSpot.value ? chosenSpot.value.spot.stubPrice : 0))
const bundleFee = computed(() =>
  chosenBundle.value
    ? chosenBundle.value.ticketPrice +
      chosenBundle.value.hotelRoomPrice * chosenBundle.value.hotelNights -
      chosenBundle.value.bundleDiscount
    : 0,
)

const totalAmount = computed(() => primaryFee.value + hotelFee.value + spotFee.value + bundleFee.value)
const estimatedPoints = computed(() => Math.max(80, Math.round(totalAmount.value * 0.2) + 60))

const timeline = computed<SummaryTimelineItem[]>(() => {
  const rows: SummaryTimelineItem[] = []
  if (props.mode === 'match' && activeTournament.value) {
    const playerNames = players.value
      .filter((p) => selectedPlayerIds.value.includes(p.id))
      .map((p) => p.name)
      .join('、')
    rows.push({
      stage: '第 1 站 · 参赛报名',
      title: `${activeTournament.value.name}（${activeDivision.value?.name ?? '默认组别'}）`,
      detail: `赛期：${activeTournament.value.dateRange} · 赛场：${anchor.value.name}${playerNames ? ` · 选手：${playerNames}` : ''}`,
      priceText: `¥${primaryFee.value}`,
      orderCategory: '门票',
    })
  } else if (activeVenue.value) {
    const slotText = chosenSlots.value.length
      ? chosenSlots.value.map((s) => `${s.courtName} ${s.timeLabel}`).join('、')
      : '待选具体时段（确认时自动为您匹配首个空闲时段）'
    rows.push({
      stage: '第 1 站 · 场地预约',
      title: activeVenue.value.name,
      detail: `日期：${selectedDateIso.value} · ${slotText}`,
      priceText: chosenSlots.value.length ? `¥${primaryFee.value}` : '待选时段',
      orderCategory: '场地',
    })
  }

  rows.push({
    stage: '第 2 站 · 抵京交通',
    title: selectedTransitLabel.value,
    detail: `目的地：${anchor.value.name}（${anchor.value.address}）`,
    priceText: transitMode.value === 'rail' ? '凭票根免费接驳' : '凭票根免费停3h',
  })

  if (chosenHotel.value && chosenRoom.value) {
    rows.push({
      stage: '第 3 站 · 精选住宿',
      title: `${chosenHotel.value.hotel.name} · ${chosenRoom.value.name}`,
      detail: `距场馆 ${chosenHotel.value.distanceText} · 入住 ${hotelNights.value} 晚 · 电话 ${chosenHotel.value.hotel.phone}`,
      priceText: `¥${hotelFee.value}`,
      orderCategory: '住宿',
    })
  }

  if (chosenRestaurant.value) {
    rows.push({
      stage: '第 4 站 · 赛后美食',
      title: chosenRestaurant.value.shop.name,
      detail: `距场馆 ${chosenRestaurant.value.distanceText} · 推荐：${chosenRestaurant.value.shop.dishes.slice(0, 2).join('、')}`,
      priceText: '到店享票根85折',
    })
  }

  if (chosenSpot.value) {
    rows.push({
      stage: '第 4 站 · 景区游玩',
      title: chosenSpot.value.spot.name,
      detail: `建议游玩 ${chosenSpot.value.spot.duration.replace(/^建议游玩\s*/, '')} · ${chosenSpot.value.spot.driveMin}`,
      priceText: spotFee.value > 0 ? `¥${spotFee.value}` : '免费开放',
      orderCategory: '门票',
    })
  }

  if (chosenBundle.value) {
    rows.push({
      stage: '返程延伸 · 顺路联游',
      title: chosenBundle.value.title,
      detail: `${chosenBundle.value.routeTitle}（${chosenBundle.value.duration}）`,
      priceText: `¥${bundleFee.value}`,
      orderCategory: '门票',
    })
  }

  return rows
})

function nextStep() {
  if (step.value === 1 && props.mode === 'court' && !chosenSlots.value.length) {
    // 自动选中第一个空闲时段，确保演示流畅不卡顿
    const firstFree = currentVenueSlots.value.find((s) => !s.booked)
    if (firstFree) {
      selectedSlotKeys.value = [firstFree.key]
      showToast(`已为您默认锁定 ${firstFree.courtName} ${firstFree.timeLabel}，可随时返回调整`)
    }
  }
  if (step.value < 5) {
    setJourneyStep((step.value + 1) as JourneyStep)
  }
}

function prevStep() {
  prevJourneyStep()
}

function handleOpenStepDetail(kind: 'tournament' | 'venue', id: string) {
  if (kind === 'venue') {
    openVenueDetail(id, { date: selectedDateIso.value })
    return
  }
  const t = tournaments.find((item) => item.id === id)
  if (t) {
    openDetailPage({
      kind: 'tournament',
      eventId: t.id,
      groupId: activeDivision.value?.id ?? t.divisions[0]?.id ?? '',
    })
  }
}

function createJourneyOrder(payload: {
  category: PortalOrder['category']
  title: string
  subtitle: string
  time: string
  amount: number
  status: PortalOrder['status']
  pointsGain: number
  receiptFields: { label: string; value: string }[]
  tournamentEntry?: PortalOrder['tournamentEntry']
}) {
  const id = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`
  const order: PortalOrder = {
    id,
    createdAt: new Date().toISOString(),
    venueId: anchor.value.venueId,
    category: payload.category,
    title: payload.title,
    subtitle: payload.subtitle,
    time: payload.time,
    amount: payload.amount,
    status: payload.status,
    cancellable: true,
    receiptFields: payload.receiptFields,
    tournamentEntry: payload.tournamentEntry,
  }
  state.orders.unshift(order)
  recordPoints(payload.pointsGain, payload.title, payload.category)
  return order
}

function handleConfirmJourney() {
  const batchCode = `TRIP-${Date.now().toString().slice(-6)}`
  const batchOrders: PortalOrder[] = []
  const tripStops: TripStop[] = []
  const commonFields = [
    { label: '行程单号', value: batchCode },
    { label: '交通指引', value: selectedTransitLabel.value },
    ...(chosenRestaurant.value
      ? [{ label: '推荐餐厅', value: `${chosenRestaurant.value.shop.name}（到店享票根85折）` }]
      : []),
  ]

  // 1. 赛事报名或场地预约直接写入个人中心订单（含完整回执字段与锁场状态）
  if (props.mode === 'match' && activeTournament.value && activeDivision.value) {
    const pickedPlayers = players.value.filter((p) => selectedPlayerIds.value.includes(p.id))
    const registrants = pickedPlayers.length
      ? pickedPlayers
      : [
          {
            id: undefined as string | undefined,
            name: currentAccount.value.name,
            level: 3.5,
          },
        ]

    const matchOrderIds: string[] = []
    for (const p of registrants) {
      const ord = createJourneyOrder({
        category: '门票',
        title: `赛事报名：${activeTournament.value.name}`,
        subtitle: `${activeDivision.value.name} · ${p.name} · ${anchor.value.name}`,
        time: activeTournament.value.dateRange,
        amount: activeDivision.value.fee,
        status: '已确认',
        pointsGain: 100,
        receiptFields: [
          { label: '参赛选手', value: `${p.name} · JSTR ${p.level.toFixed(1)}` },
          { label: '参赛组别', value: activeDivision.value.name },
          { label: '赛期与赛场', value: `${activeTournament.value.dateRange} · ${anchor.value.name}` },
          ...commonFields,
        ],
        tournamentEntry: {
          accountId: currentAccount.value.id,
          origin: currentAccount.value.origin,
          playerId: p.id,
          eventId: activeTournament.value.id,
          groupId: activeDivision.value.id,
          playerName: p.name,
          unit: currentAccount.value.city,
          level: `JSTR ${p.level.toFixed(1)}`,
        },
      })
      batchOrders.push(ord)
      matchOrderIds.push(ord.id)
    }

    tripStops.push({
      stage: '第 1 站 · 参赛报名',
      tag: '参赛',
      title: `${activeTournament.value.name}（${activeDivision.value.name}）`,
      detail: `赛期：${activeTournament.value.dateRange} · 赛场：${anchor.value.name} · 选手：${registrants.map((p) => p.name).join('、')}`,
      priceText: `¥${activeDivision.value.fee * registrants.length}`,
      orderId: matchOrderIds[0],
      nav: {
        placeName: anchor.value.name,
        address: anchor.value.address,
        lng: anchor.value.lng,
        lat: anchor.value.lat,
      },
    })
  } else if (props.mode === 'court' && activeVenue.value) {
    const slotsToBook = chosenSlots.value.length
      ? chosenSlots.value
      : currentVenueSlots.value.filter((s) => !s.booked).slice(0, 1)
    if (slotsToBook.length) {
      const dateLabel = dates.find((d) => d.iso === selectedDateIso.value)?.shortDate ?? selectedDateIso.value
      const slotAmount = slotsToBook.reduce((sum, s) => sum + s.memberPrice, 0)
      const slotSummary = slotsToBook.map((s) => `${s.courtName} ${formatHourRange(s.hour)}`).join('、')
      for (const s of slotsToBook) {
        if (!state.bookedCourtKeys.includes(s.key)) {
          state.bookedCourtKeys.push(s.key)
        }
      }
      selectedSlotKeys.value = []

      const ord = createJourneyOrder({
        category: '场地',
        title: `${activeVenue.value.name} · ${dateLabel}（${slotsToBook.length}小时）`,
        subtitle: slotSummary,
        time: `${dateLabel} ${formatHourRange(slotsToBook[0]!.hour)}`,
        amount: slotAmount,
        status: '待核销',
        pointsGain: 50 * slotsToBook.length,
        receiptFields: [
          { label: '预约场馆', value: activeVenue.value.name },
          { label: '预约日期', value: dateLabel },
          { label: '场地与时段', value: slotsToBook.map((s) => `${s.courtName} ${formatHourRange(s.hour)}`).join('\n') },
          ...commonFields,
        ],
      })
      batchOrders.push(ord)

      tripStops.push({
        stage: '第 1 站 · 场地预约',
        tag: '订场',
        title: `${activeVenue.value.name} · ${dateLabel}`,
        detail: `时段：${slotSummary} · 地址：${activeVenue.value.address}`,
        priceText: `¥${slotAmount}`,
        orderId: ord.id,
        nav: {
          placeName: activeVenue.value.name,
          address: activeVenue.value.address,
          lng: activeVenue.value.lng,
          lat: activeVenue.value.lat,
        },
      })
    }
  }

  // 2. 交通指引站点
  const selectedLot = nearbyParking.value.find((item) => selectedTransitLabel.value.includes(item.lot.name)) ?? nearbyParking.value[0]
  const selectedLine = shuttleLines.find((line) => selectedTransitLabel.value.includes(line.name)) ?? shuttleLines[0]
  tripStops.push({
    stage: '第 2 站 · 抵京交通',
    tag: transitMode.value === 'rail' ? '高铁接驳' : '自驾停车',
    title: selectedTransitLabel.value,
    detail:
      transitMode.value === 'rail' && selectedLine
        ? `路线：${selectedLine.stops.join(' → ')}（${selectedLine.frequency}）`
        : selectedLot
          ? `地址：${selectedLot.lot.address} · 距场馆 ${selectedLot.distanceText}`
          : `目的地：${anchor.value.name}（${anchor.value.address}）`,
    priceText: transitMode.value === 'rail' ? '票根免费接驳' : '票根免费停3h',
    nav:
      transitMode.value === 'rail' && selectedLine
        ? { placeName: selectedLine.name, address: selectedLine.startAddress, lng: selectedLine.lng, lat: selectedLine.lat }
        : selectedLot
          ? { placeName: selectedLot.lot.name, address: selectedLot.lot.address, lng: selectedLot.lot.lng, lat: selectedLot.lot.lat, distance: selectedLot.distanceText, driveMin: selectedLot.driveText }
          : { placeName: anchor.value.name, address: anchor.value.address, lng: anchor.value.lng, lat: anchor.value.lat },
  })

  // 3. 酒店住宿写入个人中心「住宿」订单
  if (chosenHotel.value && chosenRoom.value) {
    const ord = createJourneyOrder({
      category: '住宿',
      title: `${chosenHotel.value.hotel.name} · ${chosenRoom.value.name}`,
      subtitle: `入住 ${hotelNights.value} 晚 · 距场馆 ${chosenHotel.value.distanceText}`,
      time: `${selectedDateIso.value} 入住 · 共 ${hotelNights.value} 晚`,
      amount: hotelFee.value,
      status: '已确认',
      pointsGain: 80,
      receiptFields: [
        { label: '酒店名称', value: chosenHotel.value.hotel.name },
        { label: '预订房型', value: `${chosenRoom.value.name}（${chosenRoom.value.breakfast}）` },
        { label: '入住晚数', value: `${hotelNights.value} 晚` },
        { label: '联系电话', value: chosenHotel.value.hotel.phone },
        ...commonFields,
      ],
    })
    batchOrders.push(ord)
    tripStops.push({
      stage: '第 3 站 · 精选住宿',
      tag: '住宿',
      title: `${chosenHotel.value.hotel.name} · ${chosenRoom.value.name}`,
      detail: `入住 ${hotelNights.value} 晚 · 距场馆 ${chosenHotel.value.distanceText} · 电话 ${chosenHotel.value.hotel.phone}`,
      priceText: `¥${hotelFee.value}`,
      orderId: ord.id,
      nav: {
        placeName: chosenHotel.value.hotel.name,
        address: chosenHotel.value.hotel.address,
        lng: chosenHotel.value.hotel.lng,
        lat: chosenHotel.value.hotel.lat,
        distance: chosenHotel.value.distanceText,
        driveMin: chosenHotel.value.driveText,
      },
    })
  }

  // 4. 美食推荐站点
  if (chosenRestaurant.value) {
    tripStops.push({
      stage: '第 4 站 · 地道美食',
      tag: '美食',
      title: chosenRestaurant.value.shop.name,
      detail: `距场馆 ${chosenRestaurant.value.distanceText} · 招牌：${chosenRestaurant.value.shop.dishes.slice(0, 2).join('、')}`,
      priceText: '到店享85折',
      nav: {
        placeName: chosenRestaurant.value.shop.name,
        address: chosenRestaurant.value.shop.address,
        lng: chosenRestaurant.value.shop.lng,
        lat: chosenRestaurant.value.shop.lat,
        distance: chosenRestaurant.value.distanceText,
        driveMin: chosenRestaurant.value.driveText,
      },
    })
  }

  // 5. 景区游玩写入个人中心「门票」订单
  if (chosenSpot.value) {
    const durationClean = chosenSpot.value.spot.duration.replace(/^建议游玩\s*/, '')
    const ord = createJourneyOrder({
      category: '门票',
      title: chosenSpot.value.spot.name,
      subtitle: `建议游玩 ${durationClean} · 凭票根享优惠`,
      time: `${selectedDateIso.value} 游玩`,
      amount: spotFee.value,
      status: '待使用',
      pointsGain: 40,
      receiptFields: [
        { label: '景区景点', value: chosenSpot.value.spot.name },
        { label: '景区地址', value: chosenSpot.value.spot.address },
        { label: '开放时间', value: chosenSpot.value.spot.openHours },
        ...commonFields,
      ],
    })
    batchOrders.push(ord)
    tripStops.push({
      stage: '第 4 站 · 景区游玩',
      tag: '游玩',
      title: chosenSpot.value.spot.name,
      detail: `建议游玩 ${durationClean} · ${chosenSpot.value.spot.driveMin} · ${chosenSpot.value.spot.address}`,
      priceText: spotFee.value > 0 ? `¥${spotFee.value}` : '免费开放',
      orderId: ord.id,
      nav: {
        placeName: chosenSpot.value.spot.name,
        address: chosenSpot.value.spot.address,
        lng: chosenSpot.value.spot.lng,
        lat: chosenSpot.value.spot.lat,
        distance: chosenSpot.value.distanceText,
        driveMin: chosenSpot.value.spot.driveMin,
      },
    })
  }

  // 6. 返程联游写入个人中心「门票」订单
  if (chosenBundle.value) {
    const ord = createJourneyOrder({
      category: '门票',
      title: chosenBundle.value.title,
      subtitle: `${chosenBundle.value.routeTitle} · ${chosenBundle.value.duration}`,
      time: `${selectedDateIso.value} 出发`,
      amount: bundleFee.value,
      status: '待使用',
      pointsGain: chosenBundle.value.pointsGain,
      receiptFields: [
        { label: '联游路线', value: chosenBundle.value.routeTitle },
        { label: '行程时长', value: chosenBundle.value.duration },
        { label: '包含酒店', value: chosenBundle.value.hotelName },
        ...commonFields,
      ],
    })
    batchOrders.push(ord)
    tripStops.push({
      stage: '返程延伸 · 顺路联游',
      tag: '联游',
      title: chosenBundle.value.title,
      detail: `${chosenBundle.value.routeTitle}（${chosenBundle.value.duration}）· 含 ${chosenBundle.value.hotelName}`,
      priceText: `¥${bundleFee.value}`,
      orderId: ord.id,
    })
  }

  const confirmedTotal = batchOrders.reduce((sum, o) => sum + o.amount, 0)
  createdOrderIds.value = [...batchOrders.map((o) => o.id), ...createdOrderIds.value]

  const tripSheet: TripSheet = {
    id: batchCode,
    code: batchCode,
    mode: props.mode,
    accountId: currentAccount.value.id,
    accountName: currentAccount.value.name,
    origin: currentAccount.value.origin,
    createdAt: new Date().toISOString(),
    dateLabel: props.mode === 'match' && activeTournament.value ? activeTournament.value.dateRange : selectedDateIso.value,
    anchorName: anchor.value.name,
    anchorAddress: anchor.value.address,
    anchorLng: anchor.value.lng,
    anchorLat: anchor.value.lat,
    totalAmount: confirmedTotal,
    pointsGain: estimatedPoints.value,
    orderIds: batchOrders.map((o) => o.id),
    stops: tripStops,
  }

  addTripSheet(tripSheet)
  dismissToast()
  openTripSheet(tripSheet, true)
}

function goProfileOrders() {
  requestProfileTab('trips')
  navigateToModulePage(13)
}

function handleNavigate(payload: {
  placeName: string
  address: string
  lng: number
  lat: number
  distance?: string
  driveMin?: string
  tip?: string
}) {
  openNavigation({
    placeName: payload.placeName,
    address: payload.address,
    lng: payload.lng,
    lat: payload.lat,
    distance: payload.distance ?? '已为您规划最优路线',
    driveMin: payload.driveMin ?? '点击导航查看实时耗时',
    tip: payload.tip ?? `目的地：${payload.address}`,
  })
}

function goFullModule(moduleId: 2 | 3 | 4 | 5 | 6, params?: Record<string, string>) {
  switchModule(moduleId, params)
}
</script>

<template>
  <section class="journey-page">
    <div class="journey-shell">
      <!-- 顶部返回与模式切换栏 -->
      <header class="journey-topbar">
        <button type="button" class="back-btn" @click="returnFromJourney">
          {{ step > 1 ? '← 返回上一步' : '← 返回' }}
        </button>

        <div class="mode-tabs" role="tablist" aria-label="流程切换">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'match'"
            class="mode-tab"
            :class="{ active: mode === 'match' }"
            @click="openJourney('match')"
          >
            我要比赛 · 来京参赛流程
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'court'"
            class="mode-tab"
            :class="{ active: mode === 'court' }"
            @click="openJourney('court')"
          >
            我要订场 · 来京打球流程
          </button>
        </div>

        <button
          type="button"
          class="skip-btn"
          @click="goFullModule(2, { tab: mode === 'match' ? 'events' : 'courts' })"
        >
          直接去{{ mode === 'match' ? '赛事列表' : '订场地图' }} →
        </button>
      </header>

      <!-- 5 步横向进度条 -->
      <nav class="stepper" aria-label="行程规划步骤">
        <button
          v-for="item in stepsMeta"
          :key="item.id"
          type="button"
          class="step-node"
          :class="{ active: step === item.id, done: step > item.id }"
          @click="setJourneyStep(item.id)"
        >
          <span class="step-num">{{ step > item.id ? '✓' : item.id }}</span>
          <span class="step-label">{{ item.label }}</span>
        </button>
      </nav>

      <!-- 主体双栏：左步进内容 + 右侧实时行程清单 -->
      <div class="journey-body">
        <div class="journey-main">
          <JourneyStepTarget
            v-if="step === 1"
            :mode="mode"
            :tournaments="tournaments"
            v-model:selected-tournament-id="selectedTournamentId"
            v-model:selected-division-id="selectedDivisionId"
            :players="players"
            v-model:selected-player-ids="selectedPlayerIds"
            :courts="state.courts"
            v-model:selected-venue-id="selectedVenueId"
            v-model:selected-court-id="selectedCourtId"
            v-model:selected-date-iso="selectedDateIso"
            v-model:selected-slot-keys="selectedSlotKeys"
            :booked-court-keys="state.bookedCourtKeys"
            :discount-rate="memberTier.discount"
            @open-full-module="goFullModule(2, { tab: mode === 'match' ? 'events' : 'courts' })"
            @open-detail="handleOpenStepDetail"
          />

          <JourneyStepTransitStay
            v-else-if="step === 2 || step === 3"
            :step="step"
            :anchor="anchor"
            v-model:transit-mode="transitMode"
            :shuttle-lines="shuttleLines"
            :parking-lots="nearbyParking"
            v-model:selected-transit-label="selectedTransitLabel"
            :hotels="nearbyHotels"
            v-model:selected-hotel-id="selectedHotelId"
            v-model:selected-room-id="selectedRoomId"
            v-model:hotel-nights="hotelNights"
            @navigate="handleNavigate"
            @open-hotel-detail="openHotelDetail"
            @open-transit-module="goFullModule(6)"
            @open-stay-module="goFullModule(5)"
          />

          <JourneyStepPlaySummary
            v-else
            :step="step"
            :mode="mode"
            :anchor="anchor"
            :visitor-origin="currentAccount.origin"
            :account-name="currentAccount.name"
            :profile-orders-count="accountOrders.length"
            :synced-orders="syncedOrders"
            :restaurants="nearbyRestaurants"
            :spots="recommendedSpots"
            :return-bundles="returnBundles"
            v-model:selected-restaurant-id="selectedRestaurantId"
            v-model:selected-spot-id="selectedSpotId"
            v-model:selected-bundle-id="selectedBundleId"
            :timeline="timeline"
            :total-amount="totalAmount"
            :estimated-points="estimatedPoints"
            @navigate="handleNavigate"
            @open-spot-detail="openTourSpotDetail"
            @open-tour-module="goFullModule(3)"
            @open-food-module="goFullModule(4)"
            @confirm-journey="handleConfirmJourney"
            @view-order-receipt="viewOrderReceipt"
            @go-profile="goProfileOrders"
          />

          <!-- 底部步骤操作栏 -->
          <footer class="step-footer">
            <button v-if="step > 1" type="button" class="btn-prev" @click="prevStep">
              ← 上一步
            </button>
            <span v-else class="footer-tip">按步骤依次选定，也可点击顶部步骤随时跳转</span>

            <button v-if="step < 5" type="button" class="btn-next" @click="nextStep">
              下一步：{{ stepsMeta[step]?.label }} →
            </button>
            <button v-else type="button" class="btn-next" @click="handleConfirmJourney">
              一键确认行程与预订
            </button>
          </footer>
        </div>

        <!-- 右侧固定行程单摘要 -->
        <aside class="journey-aside" aria-label="当前已选行程">
          <div class="aside-card">
            <div class="aside-head">
              <h3>我的来京行程</h3>
              <span class="aside-count">{{ timeline.length }} 项</span>
            </div>
            <div class="aside-anchor">
              <span>锚定场馆</span>
              <strong>{{ anchor.name }}</strong>
            </div>
            <ul class="aside-list">
              <li v-for="(item, idx) in timeline" :key="item.stage + idx">
                <div class="aside-row-top">
                  <span class="aside-stage">{{ item.stage }}</span>
                  <strong class="aside-price">{{ item.priceText }}</strong>
                </div>
                <div class="aside-item-title">{{ item.title }}</div>
              </li>
            </ul>
            <div class="aside-total">
              <span>预计合计</span>
              <strong>¥{{ totalAmount }}</strong>
            </div>
            <button type="button" class="aside-cta" @click="step < 5 ? setJourneyStep(5) : handleConfirmJourney()">
              {{ step < 5 ? '预览完整行程单' : '一键确认行程与预订' }}
            </button>
            <button type="button" class="aside-profile-link" @click="goProfileOrders">
              查看个人中心订单（{{ accountOrders.length }} 条）→
            </button>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.journey-page {
  padding: 18px 0 40px;
}

.journey-shell {
  width: min(1520px, 90%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.journey-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 18px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
}

.back-btn {
  padding: 7px 14px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #163029;
  font-size: 13.5px;
  font-weight: 700;
}

.back-btn:hover {
  border-color: #0b7352;
  color: #0b7352;
}

.mode-tabs {
  display: flex;
  gap: 8px;
}

.mode-tab {
  padding: 8px 18px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #f7faf9;
  color: #3f5750;
  font-size: 14px;
  font-weight: 700;
}

.mode-tab.active {
  background: #0b7352;
  border-color: #0b7352;
  color: #ffffff;
}

.skip-btn {
  border: 0;
  background: transparent;
  color: #0b7352;
  font-size: 13.5px;
  font-weight: 700;
}

.skip-btn:hover {
  text-decoration: underline;
}

/* 5 步进度条 */
.stepper {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.step-node {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border: 1px solid #d9e5e0;
  border-radius: 2px;
  background: #ffffff;
  color: #4f675f;
  font-size: 14px;
  font-weight: 700;
  transition: all 0.16s ease;
}

.step-num {
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 999px;
  background: #e6efeb;
  color: #2f4a42;
  font-size: 12.5px;
  font-weight: 800;
  display: grid;
  place-items: center;
}

.step-node.active {
  border-color: #0b7352;
  background: #0b7352;
  color: #ffffff;
}

.step-node.active .step-num {
  background: #ffffff;
  color: #0b7352;
}

.step-node.done {
  border-color: #9ecbbd;
  background: #edf8f3;
  color: #0b7352;
}

.step-node.done .step-num {
  background: #0b7352;
  color: #ffffff;
}

/* 双栏布局 */
.journey-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 18px;
  align-items: start;
}

.journey-main {
  padding: 22px 24px;
  border: 1px solid #d5e3dc;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.step-footer {
  padding-top: 16px;
  border-top: 1px solid #e7efeb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.footer-tip {
  font-size: 13px;
  color: #6b8079;
}

.btn-prev {
  height: 42px;
  padding: 0 20px;
  border: 1px solid #cddbd5;
  border-radius: 2px;
  background: #ffffff;
  color: #1c3a30;
  font-size: 14px;
  font-weight: 700;
}

.btn-next {
  height: 42px;
  padding: 0 24px;
  border: 0;
  border-radius: 2px;
  background: #0b7352;
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 800;
}

.btn-next:hover {
  background: #07543c;
}

/* 右侧实时行程单 */
.journey-aside {
  position: sticky;
  top: 86px;
}

.aside-card {
  padding: 18px;
  border: 1px solid #d5e3dc;
  border-top: 3px solid #0b7352;
  border-radius: 2px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.aside-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.aside-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f261f;
}

.aside-count {
  padding: 2px 8px;
  background: #e8f5ef;
  color: #0b7352;
  font-size: 12px;
  font-weight: 700;
  border-radius: 2px;
}

.aside-anchor {
  padding: 10px 12px;
  background: #f5faf8;
  border: 1px solid #e1ece7;
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.aside-anchor span {
  font-size: 11.5px;
  color: #5b726a;
}

.aside-anchor strong {
  font-size: 14px;
  color: #0f261f;
}

.aside-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.aside-list li {
  padding-bottom: 10px;
  border-bottom: 1px dashed #e3ece8;
}

.aside-list li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.aside-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.aside-stage {
  font-size: 11.5px;
  font-weight: 700;
  color: #0b7352;
}

.aside-price {
  font-size: 13px;
  color: #d95224;
}

.aside-item-title {
  margin-top: 3px;
  font-size: 13.5px;
  font-weight: 700;
  color: #163029;
  line-height: 1.35;
}

.aside-total {
  padding-top: 12px;
  border-top: 1px solid #dfe9e4;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 14px;
  color: #2f4a42;
}

.aside-total strong {
  font-size: 22px;
  font-weight: 900;
  color: #d95224;
}

.aside-cta {
  width: 100%;
  height: 40px;
  border: 0;
  border-radius: 2px;
  background: #d95224;
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
}

.aside-cta:hover {
  filter: brightness(1.06);
}

.aside-profile-link {
  width: 100%;
  padding: 6px 0 2px;
  border: 0;
  background: transparent;
  color: #0b7352;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
}

.aside-profile-link:hover {
  text-decoration: underline;
}

@media (max-width: 1080px) {
  .journey-body {
    grid-template-columns: 1fr;
  }
  .journey-aside {
    position: static;
  }
}

@media (max-width: 760px) {
  .journey-shell {
    width: calc(100% - 24px);
  }
  .journey-topbar {
    flex-wrap: wrap;
  }
  .stepper {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
