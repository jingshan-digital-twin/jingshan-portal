import { resourceCatalog, type PortalResource } from './resourceCatalog'
import { restaurantCatalog, type RestaurantEntry } from './restaurantCatalog'
import { ENTERTAINMENT_ITEMS } from '../mock/data'
import { HOTEL_PROFILES } from '../mock/details'
import { TOUR_SPOTS, type TourSpot } from '../mock/tourData'
import type { CourtVenue, ModuleId } from '../types/portal'

export type RecommendTabKey =
  | 'food'
  | 'stay'
  | 'tour'
  | 'entertainment'
  | 'courts'
  | 'stewards'
  | 'ambassadors'
  | 'drivers'

export interface RecommendTabMeta {
  key: RecommendTabKey
  label: string
  moreLabel?: string
  moreModule?: ModuleId
  moreParams?: Record<string, string>
}

export const RECOMMEND_TABS: RecommendTabMeta[] = [
  { key: 'courts', label: '热门球场', moreLabel: '查看全部网球场馆', moreModule: 2, moreParams: { tab: 'courts' } },
  { key: 'stay', label: '酒店民宿', moreLabel: '查看全部酒店民宿', moreModule: 5 },
  { key: 'food', label: '地道美食', moreLabel: '查看全部地道美食', moreModule: 4 },
  { key: 'entertainment', label: '休闲娱乐', moreLabel: '查看全部休闲娱乐', moreModule: 8 },
  { key: 'tour', label: '旅游景区', moreLabel: '查看全部旅游景区', moreModule: 3 },
  { key: 'stewards', label: '网旅管家' },
  { key: 'ambassadors', label: '网球推荐官' },
  { key: 'drivers', label: '优质出行官', moreLabel: '查看出行与接驳服务', moreModule: 6 },
]

export interface RecommendPersonProfile {
  id: string
  name: string
  gender: string
  roleLabel: string
  summary: string
  description: string
  phone?: string
  image?: string | null
  douyinQrImage?: string
  detailImages?: string[]
  serviceType?: string
}

export type RecommendAction =
  | { kind: 'restaurant'; entry: RestaurantEntry }
  | { kind: 'hotel'; hotelId: string }
  | { kind: 'spot'; spot: TourSpot }
  | { kind: 'entertainment'; item: (typeof ENTERTAINMENT_ITEMS)[number] }
  | { kind: 'venue'; venueId: string }
  | { kind: 'person'; person: RecommendPersonProfile }

export interface RecommendCard {
  id: string
  title: string
  subtitle: string
  tag: string
  meta: string
  photo: string | null
  isPortrait?: boolean
  isDriver?: boolean
  personGender?: string
  personSummary?: string
  driverPhone?: string
  driverBio?: string
  action: RecommendAction
}

interface DriverFallback {
  name: string
  gender: string
  service: string
  phone: string
  bio?: string
}

const DRIVER_FALLBACKS: DriverFallback[] = [
  {
    name: '代万琼',
    gender: '女',
    service: '城市公交',
    phone: '15107261786',
    bio: '2022年起在京山市公共交通有限公司担任公交车驾驶员，耐心服务老年及外地乘客，多次获乘客表扬。',
  },
  { name: '张强', gender: '男', service: '城市公交', phone: '13872640158', bio: '京山市公共交通有限公司骨干驾驶员，熟悉市区与场馆接驳线路。' },
  { name: '梁诗明', gender: '男', service: '城市公交', phone: '15707244860', bio: '2016年起在京山市公共交通有限公司从事公交驾驶服务，安全准点。' },
  { name: '陈松', gender: '男', service: '出租车', phone: '15908696004', bio: '凯旋公司出租车驾驶员，热心公益与赛期接送服务。' },
]

export function formatPhoneDisplay(phone?: string): string {
  if (!phone) return ''
  const clean = phone.replace(/\s+/g, '')
  if (clean.length === 11) return `${clean.slice(0, 3)} ${clean.slice(3, 7)} ${clean.slice(7)}`
  return phone
}

function cleanAddress(addr?: string, fallback = '京山市'): string {
  if (!addr) return fallback
  const trimmed = addr.replace(/^湖北省荆门市/, '').trim()
  return trimmed || fallback
}

function pickUniqueByPhoto<T>(items: T[], getPhoto: (item: T) => string | null | undefined, limit: number): T[] {
  const seen = new Set<string>()
  const out: T[] = []
  for (const item of items) {
    const photo = getPhoto(item)?.trim()
    if (!photo || seen.has(photo)) continue
    seen.add(photo)
    out.push(item)
    if (out.length >= limit) break
  }
  return out
}

function toPersonProfile(row: PortalResource, roleLabel: string): RecommendPersonProfile {
  return {
    id: row.id,
    name: row.name,
    gender: row.fields['性别'] || '',
    roleLabel,
    summary: row.fields['简介'] || row.description || roleLabel,
    description: row.description || row.fields['简介'] || '',
    phone: row.servicePhone || row.fields['联系电话'] || undefined,
    image: row.image,
    douyinQrImage: row.douyinQrImage,
    detailImages: row.detailImages,
  }
}

function cleanDriverBio(bio?: string, fallback = ''): string {
  const cleaned = (bio || '').replace(/^机构\/身份：[^。]+[。.]?\s*/, '').trim()
  return cleaned || fallback
}

export function buildRecommendCards(tab: RecommendTabKey, courts: CourtVenue[], expanded = false): RecommendCard[] {
  switch (tab) {
    case 'food': {
      // 优先展示自带实拍门店图的登记餐饮及自有匹配条目，避免门店招牌与店名不符
      const matched = restaurantCatalog.filter((r) => r.fieldSources.image === 'registered' || r.source === 'example')
      const unique = pickUniqueByPhoto(matched, (r) => r.image || r.example.photo, 8)
      return unique.map((r) => ({
        id: r.id,
        title: r.name,
        subtitle: cleanAddress(r.address, r.region || '京山市区'),
        tag: r.category || '地道美食',
        meta: r.avg ? `人均 ¥${r.avg}` : `★ ${r.rating}`,
        photo: r.image || r.example.photo,
        action: { kind: 'restaurant', entry: r },
      }))
    }

    case 'stay': {
      const unique = pickUniqueByPhoto(HOTEL_PROFILES, (h) => h.photo, 8)
      return unique.map((h) => {
        const lowest = h.rooms[0]
        return {
          id: h.id,
          title: h.name,
          subtitle: cleanAddress(h.address, h.distanceToCourt),
          tag: h.category === '公寓' ? '网球公寓' : h.category,
          meta: lowest ? `¥${lowest.eventPrice}${lowest.leaseUnit}起` : `★ ${h.rating}`,
          photo: h.photo,
          action: { kind: 'hotel', hotelId: h.id },
        }
      })
    }

    case 'tour': {
      const sortedSpots = [...TOUR_SPOTS].sort((a, b) => {
        const aScenic = a.category === '景区' ? 0 : 1
        const bScenic = b.category === '景区' ? 0 : 1
        return aScenic - bScenic
      })
      const unique = pickUniqueByPhoto(sortedSpots, (s) => s.photo, 8)
      return unique.map((s) => ({
        id: s.id,
        title: s.name,
        subtitle: cleanAddress(s.address, s.region || s.distance),
        tag: s.category || '旅游景区',
        meta: s.price > 0 ? `门票 ¥${s.price}` : '免费开放',
        photo: s.photo,
        action: { kind: 'spot', spot: s },
      }))
    }

    case 'entertainment': {
      const unique = pickUniqueByPhoto(ENTERTAINMENT_ITEMS, (e) => e.photo, 8)
      return unique.map((e) => ({
        id: e.id,
        title: e.name,
        subtitle: cleanAddress(e.address, e.dist),
        tag: e.catKey || '休闲娱乐',
        meta: `★ ${e.rating}`,
        photo: e.photo,
        action: { kind: 'entertainment', item: e },
      }))
    }

    case 'courts': {
      const unique = pickUniqueByPhoto(courts, (c) => c.photo, 8)
      return unique.map((c) => ({
        id: c.id,
        title: c.name.split('（')[0] || c.name,
        subtitle: cleanAddress(c.address, c.region),
        tag: c.surfaces.slice(0, 2).join(' · ') || '标准球场',
        meta: c.minPrice > 0 ? `¥${c.minPrice}/小时起` : '公益开放',
        photo: c.photo,
        action: { kind: 'venue', venueId: c.id },
      }))
    }

    case 'stewards': {
      const rows = resourceCatalog.filter((r) => r.code === '0310' && r.fields['服务角色'] === '网旅管家')
      const list = expanded ? rows : rows.slice(0, 8)
      return list.map((row) => {
        const person = toPersonProfile(row, '网旅管家')
        return {
          id: row.id,
          title: person.name,
          subtitle: person.summary,
          tag: '网旅管家',
          meta: '',
          photo: person.image ?? null,
          isPortrait: true,
          personGender: person.gender,
          personSummary: person.description || person.summary,
          action: { kind: 'person', person },
        }
      })
    }

    case 'ambassadors': {
      const rows = resourceCatalog.filter((r) => r.code === '0310' && r.fields['服务角色'] === '网球推介官')
      const list = expanded ? rows : rows.slice(0, 8)
      return list.map((row) => {
        const person = toPersonProfile(row, '网球推荐官')
        return {
          id: row.id,
          title: person.name,
          subtitle: person.summary,
          tag: '网球推荐官',
          meta: '',
          photo: person.image ?? null,
          isPortrait: true,
          personGender: person.gender,
          personSummary: person.description || person.summary,
          action: { kind: 'person', person },
        }
      })
    }

    case 'drivers': {
      const drivers = resourceCatalog.filter((r) => r.code === '0404')
      const merged: RecommendPersonProfile[] = drivers.map((row) => {
        const prior = DRIVER_FALLBACKS.find((p) => p.name === row.name)
        const rawType = row.fields['类型']
        const serviceType = rawType === '出租' ? '出租车' : rawType === '公交' ? '城市公交' : rawType || prior?.service || '出行服务'
        return {
          id: row.id,
          name: row.name,
          gender: prior?.gender || '',
          roleLabel: '优质出行官',
          serviceType,
          summary: `${serviceType}驾驶员`,
          description: cleanDriverBio(row.description, prior?.bio || `京山${serviceType}优质驾驶员，提供安全贴心的赛期及日常接驳出行服务。`),
          phone: row.servicePhone || row.fields['联系电话'] || prior?.phone,
          image: row.image,
        }
      })
      for (const fallback of DRIVER_FALLBACKS) {
        if (!merged.some((m) => m.name === fallback.name)) {
          merged.push({
            id: `driver-${fallback.name}`,
            name: fallback.name,
            gender: fallback.gender,
            roleLabel: '优质出行官',
            serviceType: fallback.service,
            summary: `${fallback.service}驾驶员`,
            description: cleanDriverBio(fallback.bio, `京山${fallback.service}优质驾驶员。`),
            phone: fallback.phone,
          })
        }
      }
      return merged.map((person) => ({
        id: person.id,
        title: person.name,
        subtitle: person.gender ? `${person.serviceType} · ${person.gender}` : person.serviceType || '出行服务',
        tag: person.serviceType || '出行服务',
        meta: formatPhoneDisplay(person.phone) || '现场接驳服务',
        photo: null,
        isDriver: true,
        driverPhone: person.phone,
        driverBio: person.description,
        action: { kind: 'person', person },
      }))
    }
  }
}

export function getPartnerTabTotal(tab: RecommendTabKey): number {
  if (tab === 'stewards') {
    return resourceCatalog.filter((r) => r.code === '0310' && r.fields['服务角色'] === '网旅管家').length
  }
  if (tab === 'ambassadors') {
    return resourceCatalog.filter((r) => r.code === '0310' && r.fields['服务角色'] === '网球推介官').length
  }
  return 0
}
