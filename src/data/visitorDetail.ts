import type { PortalResource } from './resourceCatalog'
import type { DetailPagePayload, LightboxPayload } from '../types/portal'
import { ENTERTAINMENT_ITEMS } from '../mock/data'
import { HOTEL_PROFILES } from '../mock/details'
import { TOUR_SPOTS, TOUR_PACKAGES, type TourSpot, type TourPackageItem } from '../mock/tourData'
import { OFFLINE_STORES, storeDetail } from '../mock/offlineStores'

export function entertainmentDetail(e: (typeof ENTERTAINMENT_ITEMS)[number]): LightboxPayload {
  return {
    resourceId: e.resourceId,
    title: e.name,
    category: `${e.cat} · 点位详情`,
    photo: e.photo,
    rating: e.rating,
    subtitle: `${e.dist} ｜ ${e.desc}`,
    intro: e.intro,
    openHours: e.openHours,
    priceInfo: e.price,
    distance: e.dist,
    driveMin: e.driveMin,
    address: e.address,
    lng: e.hasLocation === false ? undefined : e.lng,
    lat: e.hasLocation === false ? undefined : e.lat,
    actionKind: 'entertainment',
    tags: e.tags,
    hotItemsTitle: '🔥 热门必体验项目与消费参考',
    hotItems: e.hotItems,
    reviews: e.detailedReviews.length ? e.detailedReviews : [e.quote],
  }
}

export function packageDetail(pkg: TourPackageItem, selection?: LightboxPayload['packageSelection']): LightboxPayload {
  return {
    resourceId: pkg.resourceId,
    title: pkg.title,
    category: `网旅套餐 · ${pkg.scope}`,
    photo: pkg.photo,
    rating: pkg.rating,
    subtitle: `${pkg.scope} ｜ ${pkg.duration} ｜ ${pkg.subtitle}`,
    intro: `${pkg.title}（${pkg.duration}）：${pkg.subtitle}。套餐包含：${pkg.includes.join('、')}。由京山市文旅局认证持证旅行社提供全程标准化履约保障。`,
    openHours: `天天发团 · ${pkg.duration}`,
    priceInfo: `¥${pkg.price}/人起`,
    priceNum: pkg.price,
    priceUnit: ' / 人起',
    distance: pkg.scope,
    driveMin: pkg.duration,
    address: pkg.address,
    lng: pkg.hasLocation === false ? undefined : pkg.lng,
    lat: pkg.hasLocation === false ? undefined : pkg.lat,
    actionKind: 'package',
    packageId: pkg.id,
    packageSelection: selection,
    tags: pkg.includes,
    highlights: pkg.highlights,
    hotItemsTitle: '✨ 套餐核心权益与行程亮点',
    hotItems: pkg.highlights.map((h, i) => ({
      name: `行程亮点 ${i + 1}`,
      tag: '已含在套餐内',
      desc: h,
    })),
    reviews: [],
  }
}

export function visitorDetailFor(record: PortalResource, spotDetail: (spot: TourSpot) => DetailPagePayload): DetailPagePayload | undefined {
  const hotel = HOTEL_PROFILES.find(h => h.resourceId === record.id)
  if (hotel) return { kind: 'hotel', hotelId: hotel.id }
  const spot = TOUR_SPOTS.find(s => s.resourceId === record.id)
  if (spot) return spotDetail(spot)
  const venue = ENTERTAINMENT_ITEMS.find(v => v.resourceId === record.id)
  if (venue?.cat === '影院') return { kind: 'cinema', resourceId: record.id }
  if (venue) return { kind: 'place', data: entertainmentDetail(venue) }
  const store = OFFLINE_STORES.find(s => s.resourceId === record.id)
  if (store) return { kind: 'place', data: storeDetail(store) }
  const pkg = TOUR_PACKAGES.find(p => p.id === record.id)
  if (pkg) return { kind: 'place', data: packageDetail(pkg) }
}
