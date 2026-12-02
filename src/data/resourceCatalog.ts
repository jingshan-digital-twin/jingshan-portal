import wechatPartnerProfiles from './wechatPartnerProfiles.json'

export interface PortalResource {
  id: string
  code: string
  name: string
  address: string
  region: string
  description: string
  group: string
  image: string | null
  /** GCJ-02 display coordinates, including representative points of court polygons. */
  longitude: number | null
  latitude: number | null
  updatedAt: string
  douyinQrImage?: string
  detailImages?: string[]
  servicePhone?: string
  fields: Record<string, string>
}

export let resourceCatalog: PortalResource[] = []
export let resourceLoadError = ''
let categoryLabels: Record<string, string> = {}

export function resourceCategoryLabel(code: string) {
  return categoryLabels[code] ?? code
}

function isResource(item: unknown): item is PortalResource {
  if (!item || typeof item !== 'object') return false
  const row = item as Record<string, unknown>
  const { code, id, image, longitude, latitude, fields } = row
  return typeof code === 'string' && /^\d{4}$/.test(code) &&
    typeof id === 'string' && id.startsWith(`resource-${code}-`) &&
    !!row.name && ['name', 'region', 'address', 'description', 'group', 'updatedAt'].every(k => typeof row[k] === 'string') &&
    (image === null || typeof image === 'string' && /^\/images\/resources\/[\da-f]{64}\.webp$/.test(image)) &&
    ((longitude === null && latitude === null) ||
      (typeof longitude === 'number' && Math.abs(longitude) <= 180 && typeof latitude === 'number' && Math.abs(latitude) <= 90)) &&
    !!fields && typeof fields === 'object' && !Array.isArray(fields) && Object.values(fields).every(v => typeof v === 'string')
}

export async function loadResourceCatalog() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/resources.json`, {
      cache: 'no-cache', signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const { categories, records } = await response.json()
    if (!categories || typeof categories !== 'object' || Array.isArray(categories) ||
        !Object.values(categories).every(v => typeof v === 'string') ||
        !Array.isArray(records) || !records.every(isResource) ||
        !records.every(r => Object.hasOwn(categories, r.code)) || new Set(records.map(r => r.id)).size !== records.length) {
      throw new Error('公众资源目录格式无效')
    }
    categoryLabels = categories
    const profiles: Record<string, (typeof wechatPartnerProfiles)[keyof typeof wechatPartnerProfiles]> = wechatPartnerProfiles
    resourceCatalog = records.map((row: PortalResource) => {
      const profile = profiles[row.id]
      if (!profile || row.name !== profile.name) return row
      return {
        ...row,
        douyinQrImage: 'douyinQrImage' in profile ? profile.douyinQrImage : undefined,
        detailImages: 'detailImages' in profile ? profile.detailImages : undefined,
        servicePhone: 'phone' in profile ? profile.phone : undefined,
        image: profile.image,
        description: profile.description,
        fields: { ...row.fields, 性别: profile.gender, 简介: profile.summary },
      }
    })
    resourceLoadError = ''
  } catch (error) {
    resourceLoadError = '资源信息暂时无法加载，请刷新重试。'
    console.error(resourceLoadError, error)
  }
}
