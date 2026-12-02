import { resourceCatalog, type PortalResource } from './resourceCatalog'

interface PlaceProfile {
  id: string
  name: string
  photo: string
  address: string
  lng: number
  lat: number
}

const partnerPlaces = resourceCatalog.filter(row => row.code === '0207')
const destinations = resourceCatalog.filter(row => ['0201', '0202', '0203', '0205', '0206', '0301', '0303', '0305', '0306'].includes(row.code))

function withPartnerDetails(row: PortalResource): PortalResource {
  const other = (row.code === '0207' ? destinations : partnerPlaces).find(place =>
    place.name === row.name && (!place.address || !row.address || place.address === row.address))
  if (!other) return row
  return {
    ...row, fields: { ...other.fields, ...row.fields },
    address: row.address || other.address, region: row.region || other.region,
    longitude: row.longitude ?? other.longitude, latitude: row.latitude ?? other.latitude,
    description: row.description || other.description, image: row.image || other.image,
  }
}

/** Use the existing category's card and booking fields as defaults for each place. */
export function visitorProfiles<T extends PlaceProfile>(
  original: T[],
  codes: string[],
  defaults: (row: PortalResource) => T,
  fields: (row: PortalResource, base: T) => Partial<T>,
  aliases: Record<string, string> = {},
): (T & { resourceId?: string; hasLocation?: boolean; region?: string })[] {
  const matched = new Set<string>()
  const rows = resourceCatalog.filter(row => codes.includes(row.code)).map(withPartnerDetails).map(row => {
    const same = original.find(place => !matched.has(place.id) &&
      (place.name === row.name || aliases[row.name] === place.id))
    if (same) matched.add(same.id)
    const base = same ?? defaults(row)
    return {
      ...base, ...fields(row, base),
      id: same?.id ?? row.id, resourceId: row.id, name: row.name,
      photo: row.image || base.photo, address: row.address || same?.address || row.region || base.address,
      region: row.region, hasLocation: row.latitude !== null || !!same,
      lng: row.longitude ?? base.lng, lat: row.latitude ?? base.lat,
    }
  })
  return [...rows, ...original.filter(place => !matched.has(place.id))]
}
