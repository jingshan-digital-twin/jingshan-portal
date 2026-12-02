import type { DetailPagePayload } from '../types/portal'
import type { PortalResource } from './resourceCatalog'
import { courtVenueId, registeredVenueForCourt } from './sportResources'
import { clubDetail, INITIAL_CLUBS } from '../mock/trainingData'
import { PORTAL_TOURNAMENTS } from '../mock/tournamentsData'

export function sportDetailForResource(row: PortalResource): DetailPagePayload | undefined {
  const venue = registeredVenueForCourt(row.id)
  if (venue) return { kind: 'venue', venueId: courtVenueId(venue) }
  if (row.code === '0106' || row.code === '0107') {
    const club = INITIAL_CLUBS.find(c => c.id === row.id)
    if (club) return { kind: 'place', data: clubDetail(club) }
  }
  if (row.code === '0108') return { kind: 'practice-game', name: row.name }
  if (row.code === '0601') {
    const event = PORTAL_TOURNAMENTS.find(e => e.resourceId === row.id)
    const division = event?.divisions[0]
    if (event && division) return { kind: 'tournament', eventId: event.id, groupId: division.id }
  }
}
