import { restaurantDetail, restaurants as examples } from '../mock/restaurants'
import type { LightboxPayload } from '../types/portal'
import type { PublicRestaurant } from './publicRestaurants'

type RestaurantSource = 'registered' | 'example'
type ExampleRestaurant = (typeof examples)[number]

export interface RestaurantEntry extends PublicRestaurant {
  source: RestaurantSource
  fieldSources: Partial<Record<keyof PublicRestaurant, RestaurantSource>>
  /** The original demo profile for sample menus, reviews, and promotions. */
  example: ExampleRestaurant
  /** Preserves old links for a sample later matched to a registered restaurant. */
  exampleId?: string
  avg: number
  rating: number
  reviews: number
  badge: string
}

// Match a specific branch. Distances, similar business names and list positions
// are not sufficient to establish that two records refer to the same premises.
function identity(name: string, address: string) {
  const normalize = (text: string) => text.normalize('NFKC').replace(/\s+/g, '')
  const street = normalize(address).replace(/^(湖北省)?(荆门市)?京山市/, '')
  return street ? JSON.stringify([normalize(name), street]) : null
}

function entry(official: PublicRestaurant | undefined, matched: ExampleRestaurant | undefined, fallback: ExampleRestaurant): RestaurantEntry {
  const example = matched ?? fallback
  const source = official ? 'registered' : 'example'
  const fieldSources: RestaurantEntry['fieldSources'] = { id: source, name: source }

  function prefer<T>(field: keyof PublicRestaurant, value: T | undefined, fallback: T): T {
    if (value != null && !(typeof value === 'string' && !value.trim())) {
      fieldSources[field] = 'registered'
      return value
    }
    if (fallback != null && fallback !== '') fieldSources[field] = 'example'
    return fallback
  }

  const exampleRegion = example.address.match(/京山市([\u4e00-\u9fff]{1,8}?(?:街道|乡|镇|林场))/)?.[1] ?? ''
  return {
    id: official?.id ?? example.id,
    name: official?.name ?? example.name,
    source, fieldSources, example, exampleId: matched?.id,
    region: prefer('region', official?.region, exampleRegion),
    category: prefer('category', official?.category, example.cat),
    address: prefer('address', official?.address, example.address),
    businessHours: prefer('businessHours', official?.businessHours, example.openHours),
    description: prefer('description', official?.description, example.intro),
    longitude: prefer('longitude', official?.longitude, example.lng),
    latitude: prefer('latitude', official?.latitude, example.lat),
    image: prefer('image', official?.image, example.photo),
    updatedAt: prefer('updatedAt', official?.updatedAt, ''),
    avg: prefer('avg', official?.avg, example.avg),
    rating: prefer('rating', official?.rating, example.rating),
    reviews: prefer('reviews', official?.reviews, example.reviews),
    badge: prefer('badge', official?.badge, example.badge),
  }
}

export function mergeRestaurants(registered: PublicRestaurant[]): RestaurantEntry[] {
  const matchedIds = new Set<string>()
  const officialKeys = registered.map(shop => identity(shop.name, shop.address))
  const demoKeys = examples.map(shop => identity(shop.name, shop.address))
  const entries = registered.map((shop, index) => {
    const key = officialKeys[index]
    const demoIndex = key ? demoKeys.indexOf(key) : -1
    const uniqueMatch = demoIndex >= 0 && demoKeys.lastIndexOf(key) === demoIndex &&
      officialKeys.indexOf(key) === officialKeys.lastIndexOf(key)
    const matched = uniqueMatch ? examples[demoIndex] : undefined
    if (matched) matchedIds.add(matched.id)
    const sameCategory = examples.filter(item => item.cat === shop.category)
    const templates = sameCategory.length ? sameCategory : examples
    return entry(shop, matched, templates[index % templates.length]!)
  })
  return entries.concat(examples.filter(shop => !matchedIds.has(shop.id)).map(shop => entry(undefined, shop, shop)))
}

export function restaurantProfile(entry: RestaurantEntry): ExampleRestaurant {
  return {
    ...entry.example,
    id: entry.id, name: entry.name, cat: entry.category, address: entry.address,
    openHours: entry.businessHours, intro: entry.description, photo: entry.image ?? entry.example.photo,
    lng: entry.longitude ?? entry.example.lng, lat: entry.latitude ?? entry.example.lat,
    rating: entry.rating, avg: entry.avg, reviews: entry.reviews, badge: entry.badge,
  }
}

export function restaurantPlace(entry: RestaurantEntry): LightboxPayload {
  const profile = restaurantProfile(entry)
  const place = restaurantDetail(profile)
  place.menuKey = entry.example.name
  if (entry.fieldSources.badge === 'registered') {
    place.priceInfo = `人均 ¥${entry.avg} · ${entry.badge}`
    place.navTip = entry.badge
    place.tags = [entry.badge, ...profile.tags.filter(tag => !/折|满减|票根/.test(tag) && tag !== entry.badge)]
  }
  return place
}

export let restaurantCatalog = mergeRestaurants([])

export function setRegisteredRestaurants(rows: PublicRestaurant[]) {
  restaurantCatalog = mergeRestaurants(rows)
}

export function featuredRestaurantCards<T extends { name: string; photo: string; badge: string; rating: number; avg: number }>(cards: T[]) {
  return cards.map((card, index) => {
    const shop = restaurantCatalog[index]!
    return {
      ...card, id: shop.id, name: shop.name,
      photo: shop.fieldSources.image === 'registered' && shop.image ? shop.image : card.photo,
      badge: shop.fieldSources.badge === 'registered' ? shop.badge : card.badge,
      rating: shop.fieldSources.rating === 'registered' ? shop.rating : card.rating,
      avg: shop.fieldSources.avg === 'registered' ? shop.avg : card.avg,
    }
  })
}

export function findRestaurant(id: string) {
  return restaurantCatalog.find(shop => shop.id === id || shop.exampleId === id)
}
