import { ref } from 'vue'
import type { JourneyMode } from './journeyState'

export interface TripNavTarget {
  placeName: string
  address: string
  lng: number
  lat: number
  distance?: string
  driveMin?: string
  tip?: string
}

export interface TripStop {
  stage: string
  tag: string
  title: string
  detail: string
  priceText: string
  orderId?: string
  nav?: TripNavTarget
}

export interface TripSheet {
  id: string
  code: string
  mode: JourneyMode
  accountId: string
  accountName: string
  origin: string
  createdAt: string
  dateLabel: string
  anchorName: string
  anchorAddress: string
  anchorLng: number
  anchorLat: number
  totalAmount: number
  pointsGain: number
  orderIds: string[]
  stops: TripStop[]
}

const STORAGE_KEY = 'jingshan_portal_trip_sheets_v1'

function loadTrips(): TripSheet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveTrips(list: TripSheet[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage quota errors
  }
}

const tripSheets = ref<TripSheet[]>(loadTrips())
const activeTripSheet = ref<TripSheet | null>(null)
const tripOpenedFromCheckout = ref(false)
const requestedProfileTab = ref<'orders' | 'trips' | 'filings' | 'coupons' | 'ability' | null>(null)

export function useTripSheetStore() {
  function addTripSheet(sheet: TripSheet) {
    tripSheets.value = [sheet, ...tripSheets.value.filter((item) => item.id !== sheet.id)]
    saveTrips(tripSheets.value)
  }

  function openTripSheet(sheet: TripSheet, fromCheckout = false) {
    activeTripSheet.value = sheet
    tripOpenedFromCheckout.value = fromCheckout
  }

  function closeTripSheet() {
    activeTripSheet.value = null
    tripOpenedFromCheckout.value = false
  }

  function getAccountTrips(accountId: string) {
    return tripSheets.value.filter((item) => item.accountId === accountId)
  }

  function requestProfileTab(tab: 'orders' | 'trips' | 'filings' | 'coupons' | 'ability') {
    requestedProfileTab.value = tab
  }

  function consumeRequestedProfileTab() {
    const tab = requestedProfileTab.value
    requestedProfileTab.value = null
    return tab
  }

  return {
    tripSheets,
    activeTripSheet,
    tripOpenedFromCheckout,
    requestedProfileTab,
    addTripSheet,
    openTripSheet,
    closeTripSheet,
    getAccountTrips,
    requestProfileTab,
    consumeRequestedProfileTab,
  }
}
