import { setRegisteredRestaurants } from './restaurantCatalog'

export interface PublicRestaurant {
  id: string
  name: string
  region: string
  category: string
  address: string
  businessHours: string
  description: string
  /** GCJ-02, the coordinate system used by the portal's Amap tiles. */
  longitude: number | null
  latitude: number | null
  image: string | null
  updatedAt: string
  avg?: number
  rating?: number
  reviews?: number
  badge?: string
}

export let publicRestaurants: PublicRestaurant[] = []
export let publicRestaurantsLoadError = ''

function isPublicRestaurant(row: unknown): row is PublicRestaurant {
  if (!row || typeof row !== 'object') return false
  const fields = row as Record<string, unknown>
  const hasText = ['id', 'name', 'region', 'category', 'address', 'businessHours', 'description', 'updatedAt']
    .every(key => typeof fields[key] === 'string')
  const { longitude, latitude, image, avg, rating, reviews, badge } = fields
  const coordinatesValid = (longitude === null && latitude === null) ||
    (typeof longitude === 'number' && Math.abs(longitude) <= 180 &&
     typeof latitude === 'number' && Math.abs(latitude) <= 90)
  const statsValid = (avg === undefined || (typeof avg === 'number' && Number.isFinite(avg) && avg >= 0)) &&
    (rating === undefined || (typeof rating === 'number' && rating >= 0 && rating <= 5)) &&
    (reviews === undefined || (typeof reviews === 'number' && Number.isSafeInteger(reviews) && reviews >= 0)) &&
    (badge === undefined || typeof badge === 'string')
  return hasText && Boolean(fields.id && fields.name) && coordinatesValid && statsValid &&
    (image === null || (typeof image === 'string' && /^\/images\/restaurants\/[\w.-]+\.(?:jpe?g|png|webp)$/i.test(image)))
}

export async function loadPublicRestaurants(): Promise<void> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/restaurants.json`, {
      cache: 'no-cache',
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const rows: unknown = await response.json()
    if (!Array.isArray(rows) || !rows.every(isPublicRestaurant) ||
        new Set(rows.map(row => row.id)).size !== rows.length) {
      throw new Error('餐饮名录字段无效或编号重复')
    }
    publicRestaurants = rows
    setRegisteredRestaurants(rows)
    publicRestaurantsLoadError = ''
  } catch (error) {
    publicRestaurantsLoadError = '餐饮名录暂时无法加载，请刷新重试。'
    console.error(publicRestaurantsLoadError, error)
  }
}
