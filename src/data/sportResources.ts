import { resourceCatalog, type PortalResource } from './resourceCatalog'
import type { CourtVenue, CourtUnit } from '../types/portal'

export const courtCodes = ['0101', '0102', '0103', '0104', '0105']

export interface RegisteredVenue {
  id: string
  key: string
  name: string
  region: string
  courts: PortalResource[]
  photos: string[]
  /** A mapped court nearest to the venue's center, in GCJ-02. */
  longitude: number | null
  latitude: number | null
  address: string
  description: string
  fields: Record<string, string>
}

export function isRegisteredCourtCode(code: string) {
  return courtCodes.includes(code)
}

function venueKey(court: PortalResource) {
  const name = court.group.trim()
  return name ? JSON.stringify([court.region, name]) : court.id
}

function representativePoint(courts: PortalResource[]) {
  const points = courts.flatMap(({ longitude, latitude }) =>
    longitude !== null && latitude !== null ? [{ longitude, latitude }] : [],
  )
  if (!points.length) return { longitude: null, latitude: null }
  const lng = points.reduce((sum, p) => sum + p.longitude, 0) / points.length
  const lat = points.reduce((sum, p) => sum + p.latitude, 0) / points.length
  const longitudeScale = Math.cos(lat * Math.PI / 180)
  const distance = (p: typeof points[number]) =>
    ((p.longitude - lng) * longitudeScale) ** 2 + (p.latitude - lat) ** 2
  return points.reduce((best, p) => distance(p) < distance(best) ? p : best)
}

function venueFields(courts: PortalResource[]) {
  const fields: Record<string, string> = {}
  const keys = new Set(courts.flatMap(court => Object.keys(court.fields)))
  for (const key of keys) {
    const values = new Map<string, number>()
    for (const court of courts) {
      const value = court.fields[key]?.trim()
      if (value) values.set(value, (values.get(value) ?? 0) + 1)
    }
    if (!values.size) continue
    fields[key] = [...values].map(([raw, count]) => {
      const value = key === '开放时段' ? raw.split('|').join('、') : raw
      return count === courts.length ? value : `${value}（${count}片）`
    }).join('；')
  }
  return fields
}

function groupCourts(records: PortalResource[]): RegisteredVenue[] {
  const groups = new Map<string, PortalResource[]>()
  for (const court of records) {
    if (!isRegisteredCourtCode(court.code)) continue
    const key = venueKey(court)
    const group = groups.get(key)
    if (group) group.push(court)
    else groups.set(key, [court])
  }
  return Array.from(groups, ([key, courts]) => {
    const first = courts[0]!
    return {
      key, id: key, name: first.group.trim() || first.name, region: first.region, courts,
      ...representativePoint(courts),
      photos: [...new Set(courts.flatMap(court => court.image ? [court.image] : []))],
      address: [...new Set(courts.map(court => court.address.trim()).filter(Boolean))].join('；'),
      description: courts.every(court => court.description === first.description) ? first.description : '',
      fields: venueFields(courts),
    }
  })
}

let indexedRecords: PortalResource[] | undefined
let venues: RegisteredVenue[] = []
let venuesById = new Map<string, RegisteredVenue>()
let venuesByCourt = new Map<string, RegisteredVenue>()

/** Each snapshot replaces the records array, including when the import completes after startup. */
export function registeredVenueGroups(records = resourceCatalog): RegisteredVenue[] {
  if (records !== resourceCatalog) return groupCourts(records)
  if (indexedRecords !== records) {
    venues = groupCourts(records)
    venuesById = new Map(venues.map(venue => [venue.id, venue]))
    venuesByCourt = new Map(venues.flatMap(venue => venue.courts.map(court => [court.id, venue] as const)))
    indexedRecords = records
  }
  return venues
}

export function getRegisteredVenueById(id: string) {
  registeredVenueGroups()
  return venuesById.get(id)
}

export function registeredVenueForCourt(id: string) {
  registeredVenueGroups()
  return venuesByCourt.get(id)
}

// These venues already have booking and order links in the original portal.
const existingVenues: Record<string, { region: string; id: string }> = {
  京山国际网球中心: { region: '温泉街道', id: 'venue-international' },
  京山网球训练基地: { region: '温泉街道', id: 'venue-training-base' },
  京山文峰公园网球场: { region: '新市街道', id: 'venue-wenfeng' },
  京山市老年大学网球场: { region: '新市街道', id: 'venue-senior' },
}

export function courtVenueId(venue: RegisteredVenue): string {
  const existing = existingVenues[venue.name]
  if (existing?.region === venue.region) return existing.id
  // Match the venue independently of its court order and membership.
  return 'venue-' + btoa(String.fromCharCode(...new TextEncoder().encode(venue.id)))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function minutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h! * 60 + m!
}

export function isCourtHourOpen(court: CourtUnit | undefined, hour: string): boolean {
  if (!court || court.closed) return false
  if (!court.openHours) return true
  const ranges = [...court.openHours.matchAll(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/g)]
  const start = minutes(hour)
  return !ranges.length || ranges.some(([, from, to]) => minutes(from!) <= start && start + 60 <= minutes(to!))
}

export function mergeCourtVenues(original: CourtVenue[]): CourtVenue[] {
  const venues = registeredVenueGroups().map((group): CourtVenue => {
    const id = courtVenueId(group)
    const match = original.find(venue => venue.id === id)
    const base = match ?? original.find(v => v.region === group.region) ?? original[0]!
    const venueHours = match?.openHours === '全天开放' && group.fields['开放方式'] === '全天开放'
      ? '全天开放' : group.fields['开放时段'] || group.fields['开放方式'] || base.openHours
    const courts = group.courts.map((row, i): CourtUnit => {
      const template = base.courts[i % base.courts.length]!
      const surface = row.fields['地面类型']
      const env = row.fields['场地形式']
      return {
        ...template, id: match?.courts[i]?.id ?? row.id, name: row.name,
        surface: surface === '硬地' || surface === '红土' || surface === '草地' || surface === '沙地' ? surface : template.surface,
        env: env === '室外球场' ? '室外' : env === '室内球场' ? '室内' : env === '风雨球场' ? '风雨棚' : template.env,
        closed: row.fields['开放方式'] === '不开放' || row.fields['建设状态'] === '在建',
        openHours: row.fields['开放时段'],
      }
    })
    return {
      ...base, id, name: group.name, region: group.region || base.region,
      address: group.address || match?.address || [group.region, group.name].filter(Boolean).join(' · '),
      lng: group.longitude ?? base.lng, lat: group.latitude ?? base.lat,
      photo: group.photos[0] ?? base.photo, gallery: group.photos.length ? group.photos : undefined,
      galleryCount: group.photos.length || base.galleryCount,
      courts, surfaces: [...new Set(courts.map(c => c.surface))], envs: [...new Set(courts.map(c => c.env))],
      openHours: courts.every(c => c.closed) ? '不开放' : venueHours,
      tags: [...new Set([
        group.fields['权属'], group.fields['场地形式'], group.fields['地面类型'], group.fields['建设状态'], group.fields['开放方式'],
        ...['管理单位', '运营单位'].flatMap(key => group.fields[key] ? [key + ' · ' + group.fields[key]] : []),
        ...base.tags,
      ].filter((s): s is string => !!s))],
    }
  })
  const ids = new Set(venues.map(v => v.id))
  return [...venues, ...original.filter(v => !ids.has(v.id))]
}
