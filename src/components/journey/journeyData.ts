import { isCourtHourOpen } from '../../data/sportResources'
import { HOTEL_PROFILES } from '../../mock/details'
import { restaurants } from '../../mock/restaurants'
import { COURT_HOURS, formatHourRange, getCourtBookingDates } from '../../mock/schedules'
import {
  RETURN_TRIP_BUNDLES,
  TENNIS_BUS_LINES,
  TOUR_SPOTS,
  type ReturnTripBundle,
  type TourSpot,
} from '../../mock/tourData'
import { PORTAL_TOURNAMENTS, type PortalTournament, type TournamentDivision } from '../../mock/tournamentsData'
import { formatDistanceMeters, haversineMeters } from '../../mock/venuePois'
import type { CourtVenue, HotelProfile, VisitorOrigin } from '../../types/portal'

export interface AnchorPoint {
  name: string
  address: string
  lng: number
  lat: number
  venueId?: string
}

export interface RankedHotel {
  hotel: HotelProfile
  distanceMeters: number
  distanceText: string
  driveText: string
  lowestPrice: number
}

export interface RankedRestaurant {
  shop: (typeof restaurants)[number]
  distanceMeters: number
  distanceText: string
  driveText: string
}

export interface RankedSpot {
  spot: TourSpot
  distanceMeters: number
  distanceText: string
}

export interface JourneyCourtSlot {
  courtId: string
  courtName: string
  surface: string
  env: string
  hour: string
  timeLabel: string
  price: number
  memberPrice: number
  booked: boolean
  key: string
}

const DEFAULT_ANCHOR: AnchorPoint = {
  name: '京山国际网球中心',
  address: '京山市温泉街道网球大道1号',
  lng: 113.1192,
  lat: 31.0221,
  venueId: 'venue-international',
}

export function estimateDriveText(meters: number): string {
  if (meters <= 800) return `步行约 ${Math.max(2, Math.round(meters / 75))} 分钟`
  const mins = Math.max(3, Math.round(meters / 460))
  return `车程约 ${mins} 分钟`
}

export function getSelectableTournaments(): PortalTournament[] {
  const rank = (t: PortalTournament) => {
    if (t.status === '报名中') return 0
    if (t.status === '进行中') return 1
    if (t.status === '未开始') return 2
    return 3
  }
  const seenPhotos = new Set<string>()
  const ordered = [...PORTAL_TOURNAMENTS]
    .filter((t) => t.status === '报名中' || t.status === '进行中' || t.divisions.some((d) => d.status === '报名中'))
    .sort((a, b) => rank(a) - rank(b))
    .filter((t) => {
      if (seenPhotos.has(t.photo)) return false
      seenPhotos.add(t.photo)
      return true
    })
  return (ordered.length ? ordered : PORTAL_TOURNAMENTS).slice(0, 6)
}

export function getOpenDivisions(tournament: PortalTournament): TournamentDivision[] {
  const open = tournament.divisions.filter((d) => d.status === '报名中')
  return open.length ? open : tournament.divisions
}

export function resolveVenueAnchor(venueId: string | undefined, courts: CourtVenue[], fallbackName?: string): AnchorPoint {
  const matched =
    (venueId ? courts.find((c) => c.id === venueId) : undefined) ??
    (fallbackName ? courts.find((c) => c.name.includes(fallbackName) || fallbackName.includes(c.name)) : undefined) ??
    courts[0]

  if (!matched) return DEFAULT_ANCHOR
  return {
    name: matched.name,
    address: matched.address,
    lng: matched.lng,
    lat: matched.lat,
    venueId: matched.id,
  }
}

export function buildVenueSlots(
  venue: CourtVenue,
  dateIso: string,
  bookedKeys: string[],
  discountRate: number,
  courtId?: string,
): JourneyCourtSlot[] {
  const targetCourt = venue.courts.find((c) => c.id === courtId && !c.closed) ?? venue.courts.find((c) => !c.closed)
  if (!targetCourt) return []
  return COURT_HOURS.filter((hour) => isCourtHourOpen(targetCourt, hour)).map((hour) => {
    const h = Number(hour.split(':')[0])
    const basePrice = h >= 18 ? targetCourt.nightPrice : targetCourt.dayPrice
    const memberPrice = Math.max(20, Math.round(basePrice * discountRate))
    const key = `${venue.id}|${dateIso}|${targetCourt.id}|${hour}`
    return {
      courtId: targetCourt.id,
      courtName: targetCourt.name,
      surface: targetCourt.surface,
      env: targetCourt.env,
      hour,
      timeLabel: formatHourRange(hour),
      price: basePrice,
      memberPrice,
      booked: bookedKeys.includes(key),
      key,
    }
  })
}

export function getJourneyDates() {
  return getCourtBookingDates()
}

export function getNearbyHotels(anchor: AnchorPoint, limit = 4): RankedHotel[] {
  const seenPhotos = new Set<string>()
  return HOTEL_PROFILES.map((hotel) => {
    const distanceMeters = Math.round(haversineMeters(anchor.lat, anchor.lng, hotel.lat, hotel.lng))
    const lowestPrice = Math.min(...hotel.rooms.map((r) => r.eventPrice || r.originalPrice))
    return {
      hotel,
      distanceMeters,
      distanceText: formatDistanceMeters(distanceMeters),
      driveText: estimateDriveText(distanceMeters),
      lowestPrice,
    }
  })
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .filter((item) => {
      if (seenPhotos.has(item.hotel.photo)) return false
      seenPhotos.add(item.hotel.photo)
      return true
    })
    .slice(0, limit)
}

export function getNearbyRestaurants(anchor: AnchorPoint, limit = 4): RankedRestaurant[] {
  const seenPhotos = new Set<string>()
  return restaurants
    .filter((shop) => shop.lng && shop.lat && shop.photo)
    .map((shop) => {
      const distanceMeters = Math.round(haversineMeters(anchor.lat, anchor.lng, shop.lat, shop.lng))
      return {
        shop,
        distanceMeters,
        distanceText: formatDistanceMeters(distanceMeters),
        driveText: estimateDriveText(distanceMeters),
      }
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters || b.shop.rating - a.shop.rating)
    .filter((item) => {
      if (seenPhotos.has(item.shop.photo)) return false
      seenPhotos.add(item.shop.photo)
      return true
    })
    .slice(0, limit)
}

export function getRecommendedSpots(anchor: AnchorPoint, limit = 4): RankedSpot[] {
  const seenPhotos = new Set<string>()
  return TOUR_SPOTS.filter((spot) => spot.photo && spot.lng && spot.lat)
    .map((spot) => {
      const distanceMeters = Math.round(haversineMeters(anchor.lat, anchor.lng, spot.lat, spot.lng))
      return {
        spot,
        distanceMeters,
        distanceText: formatDistanceMeters(distanceMeters),
      }
    })
    .sort((a, b) => b.spot.rating - a.spot.rating || a.distanceMeters - b.distanceMeters)
    .filter((item) => {
      if (seenPhotos.has(item.spot.photo)) return false
      seenPhotos.add(item.spot.photo)
      return true
    })
    .slice(0, limit)
}

export function getMatchedReturnBundles(origin: VisitorOrigin): ReturnTripBundle[] {
  const key = origin.includes('北京')
    ? 'beijing'
    : origin.includes('深圳')
      ? 'shenzhen'
      : origin.includes('武汉')
        ? 'wuhan'
        : 'all'
  const sorted = [...RETURN_TRIP_BUNDLES].sort((a, b) => {
    const scoreA = a.originKey === key ? 2 : a.originKey === 'all' ? 1 : 0
    const scoreB = b.originKey === key ? 2 : b.originKey === 'all' ? 1 : 0
    return scoreB - scoreA
  })
  return sorted.slice(0, 2)
}

export function getRailShuttleLines() {
  return TENNIS_BUS_LINES.slice(0, 3)
}

export function getNearbyParking<T extends { lng: number; lat: number }>(anchor: AnchorPoint, lots: T[]) {
  return lots
    .map((lot) => {
      const distanceMeters = Math.round(haversineMeters(anchor.lat, anchor.lng, lot.lat, lot.lng))
      return {
        lot,
        distanceMeters,
        distanceText: formatDistanceMeters(distanceMeters),
        driveText: estimateDriveText(distanceMeters),
      }
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
}
